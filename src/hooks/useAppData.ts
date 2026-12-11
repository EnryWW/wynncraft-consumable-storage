/*
 * Toàn bộ dữ liệu của web và các thao tác: chọn / tạo (trống) / đổi tên / xoá profile (xoá hết thì tạo lại profile mặc định có sẵn consu của cơ sở dữ liệu), lưu / xoá consu, thêm nhiều consu một lần (từ cơ sở dữ liệu có sẵn),
 * danh sách Craft (kèm 1 lần craft trước: lưu khi Copy / Xoá hết, nạp lại thì đổi chỗ với danh sách đang có), nhập file (gộp theo tên profile,
 * consu giống 100% thì bỏ qua và báo số consu bỏ qua). Consu có hash mà chưa biết vị trí 6 ô ingredient thì tự giải mã hash
 * để điền (chỉ khi ingredients giải ra khớp với ingredients đang lưu; mỗi hash chỉ thử 1 lần). Tên profile không phân biệt hoa / thường, 2 tên mặc định coi là 1. Mọi thay đổi tự lưu vào localStorage.
 */
import { useCallback, useEffect, useMemo, useState } from 'react'
import { useToast } from '../components/toastContext'
import { useI18n, type Msg } from '../i18n/i18nContext'
import { ingredientsKey } from '../lib/duplicate'
import { uniqueId } from '../lib/format'
import { readLinks } from '../lib/wynnbuilder'
import { defaultProfile, loadData, mergeConsumables, newProfile, profileKey, profileLabel, saveData, type Imported } from '../lib/storage'
import type { AppData, Consu, Profile } from '../types'

const triedSlots = new Set<string>()

export function useAppData() {
  const [data, setData] = useState<AppData>(loadData)
  const toast = useToast()
  const { t } = useI18n()

  useEffect(() => {
    const todo = data.profiles.flatMap((p) => p.consumables).filter((c) => c.hash && !c.slots.length && !triedSlots.has(c.hash))
    if (!todo.length) return
    const hashes = [...new Set(todo.map((c) => c.hash))]
    hashes.forEach((h) => triedSlots.add(h))
    readLinks(hashes.join(';'))
      .then((results) => {
        const found = new Map(results.flatMap((r) => ('draft' in r ? [[r.input, r.draft] as const] : [])))
        const fill = (c: Consu) => {
          const d = !c.slots.length && found.get(c.hash)
          return d && ingredientsKey(d.ingredients) === ingredientsKey(c.ingredients) ? { ...c, slots: d.slots } : c
        }
        setData((cur) => ({ ...cur, profiles: cur.profiles.map((p) => ({ ...p, consumables: p.consumables.map(fill) })) }))
      })
      .catch(() => undefined)
  }, [data])

  useEffect(() => {
    const err = saveData(data)
    if (err) toast(t('toast.storageFail', { msg: err }), { ms: 5000 })
  }, [data, toast, t])

  const profile = useMemo(
    () => data.profiles.find((p) => p.id === data.currentId) ?? data.profiles[0],
    [data],
  )

  const updateProfile = useCallback((fn: (p: Profile) => Profile) => {
    setData((d) => ({ ...d, profiles: d.profiles.map((p) => (p.id === d.currentId ? fn(p) : p)) }))
  }, [])

  const selectProfile = (id: string) => setData((d) => ({ ...d, currentId: id }))

  const createProfile = (name: string) =>
    setData((d) => {
      const p = newProfile(name, [], d.profiles.map((x) => x.id))
      return { ...d, currentId: p.id, profiles: [...d.profiles, p] }
    })

  const renameProfile = (name: string) => updateProfile((p) => ({ ...p, name }))

  const deleteProfile = (defaultName: string) =>
    setData((d) => {
      const rest = d.profiles.filter((p) => p.id !== d.currentId)
      const profiles = rest.length ? rest : [defaultProfile(defaultName)]
      return { ...d, currentId: profiles[0].id, profiles }
    })

  const saveConsu = (c: Omit<Consu, 'id'> & { id?: string }) =>
    updateProfile((p) => {
      if (c.id && p.consumables.some((x) => x.id === c.id)) {
        return { ...p, consumables: p.consumables.map((x) => (x.id === c.id ? (c as Consu) : x)) }
      }
      const id = uniqueId(c.name, p.consumables.map((x) => x.id))
      return { ...p, consumables: [...p.consumables, { ...c, id }] }
    })

  const addConsumables = (list: Consu[]) => {
    const merged = mergeConsumables(profile.consumables, list)
    updateProfile((p) => ({ ...p, consumables: merged.list }))
    return merged
  }

  const deleteConsu = (id: string) =>
    updateProfile((p) => ({
      ...p,
      consumables: p.consumables.filter((x) => x.id !== id),
      craft: p.craft.filter((r) => r.id !== id),
    }))

  const craftAdd = (id: string, n = 1) =>
    updateProfile((p) => {
      const row = p.craft.find((r) => r.id === id)
      return {
        ...p,
        craft: row ? p.craft.map((r) => (r.id === id ? { ...r, count: r.count + n } : r)) : [...p.craft, { id, count: n }],
      }
    })
  const craftSet = (id: string, count: number) =>
    updateProfile((p) => ({
      ...p,
      craft: p.craft.map((r) => (r.id === id ? { ...r, count: Math.max(1, Math.floor(count) || 1) } : r)),
    }))
  const craftRemove = (id: string) => updateProfile((p) => ({ ...p, craft: p.craft.filter((r) => r.id !== id) }))
  const snapshot = (p: Profile, speed: boolean): Profile =>
    p.craft.length ? { ...p, lastCraft: { craft: p.craft, speed, at: Date.now() } } : p
  const craftSnapshot = (speed: boolean) => updateProfile((p) => snapshot(p, speed))
  const craftClear = (speed: boolean) => updateProfile((p) => ({ ...snapshot(p, speed), craft: [] }))
  const craftRestore = (speed: boolean) =>
    updateProfile((p) => {
      if (!p.lastCraft) return p
      const craft = p.lastCraft.craft.filter((r) => p.consumables.some((c) => c.id === r.id))
      return { ...p, craft, lastCraft: snapshot(p, speed).lastCraft ?? p.lastCraft }
    })

  const label = (name: string) => profileLabel(name, t('profile.defaultName'))
  const profileExists = (name: string, exceptId?: string) =>
    data.profiles.some((p) => p.id !== exceptId && profileKey(p.name) === profileKey(name))

  const applyImport = (imp: Imported): Msg[] => {
    const skippedMsg = (k: number): Msg[] => (k ? [{ key: 'import.skipped', params: { k } }] : [])
    if (imp.kind === 'consumables' && !imp.name) {
      const merged = mergeConsumables(profile.consumables, imp.consumables)
      updateProfile((p) => ({ ...p, consumables: merged.list }))
      return [{ key: 'import.intoCurrent', params: { n: merged.added, name: label(profile.name) } }, ...skippedMsg(merged.skipped)]
    }
    const incoming = imp.kind === 'backup' ? imp.profiles : [newProfile(imp.name, imp.consumables)]
    let profiles = [...data.profiles]
    let currentId = data.currentId
    let created = 0
    let added = 0
    let skipped = 0
    for (const inc of incoming) {
      const same = profiles.find((p) => profileKey(p.name) === profileKey(inc.name))
      if (same) {
        const merged = mergeConsumables(same.consumables, inc.consumables)
        added += merged.added
        skipped += merged.skipped
        profiles = profiles.map((p) => (p.id === same.id ? { ...p, consumables: merged.list } : p))
        currentId = same.id
      } else {
        created++
        added += inc.consumables.length
        const id = uniqueId(inc.name, profiles.map((p) => p.id))
        profiles.push({ ...inc, id })
        currentId = id
      }
    }
    setData({ ...data, currentId, profiles })

    if (incoming.length === 1) {
      const key = created ? 'import.intoNewProfile' : 'import.intoProfile'
      return [{ key, params: { n: added, name: label(incoming[0].name) } }, ...skippedMsg(skipped)]
    }
    return [{ key: 'import.many', params: { p: incoming.length, n: added, c: created } }, ...skippedMsg(skipped)]
  }

  return {
    data,
    profile,
    selectProfile,
    createProfile,
    renameProfile,
    deleteProfile,
    saveConsu,
    addConsumables,
    deleteConsu,
    craftAdd,
    craftSet,
    craftRemove,
    craftClear,
    craftSnapshot,
    craftRestore,
    applyImport,
    profileExists,
  }
}

export type AppActions = ReturnType<typeof useAppData>
