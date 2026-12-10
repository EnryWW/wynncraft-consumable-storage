/*
 * Toàn bộ dữ liệu của web và các thao tác: chọn / tạo / đổi tên / xoá profile, lưu / xoá consu,
 * danh sách Craft (kèm 1 lần craft trước: lưu khi Copy / Xoá hết, nạp lại thì đổi chỗ với danh sách đang có), nhập file (gộp theo tên profile). Mọi thay đổi tự lưu vào localStorage.
 */
import { useCallback, useEffect, useMemo, useState } from 'react'
import { useToast } from '../components/toastContext'
import { useI18n, type Msg } from '../i18n/i18nContext'
import { uniqueId } from '../lib/format'
import { isDefaultProfileName, loadData, mergeConsumables, newProfile, profileLabel, saveData, type Imported } from '../lib/storage'
import type { AppData, Consu, Profile } from '../types'

export function useAppData() {
  const [data, setData] = useState<AppData>(loadData)
  const toast = useToast()
  const { t } = useI18n()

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
      const profiles = rest.length ? rest : [newProfile(defaultName)]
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
  const applyImport = (imp: Imported): Msg => {
    if (imp.kind === 'consumables' && !imp.name) {
      updateProfile((p) => ({ ...p, consumables: mergeConsumables(p.consumables, imp.consumables) }))
      return { key: 'import.intoCurrent', params: { n: imp.consumables.length, name: label(profile.name) } }
    }
    const incoming = imp.kind === 'backup' ? imp.profiles : [newProfile(imp.name, imp.consumables)]
    const key = (name: string) => (isDefaultProfileName(name) ? '\u0000default' : name.trim().toLowerCase())
    let profiles = [...data.profiles]
    let currentId = data.currentId
    let created = 0
    for (const inc of incoming) {
      const same = profiles.find((p) => key(p.name) === key(inc.name))
      if (same) {
        profiles = profiles.map((p) =>
          p.id === same.id ? { ...p, consumables: mergeConsumables(p.consumables, inc.consumables) } : p,
        )
        currentId = same.id
      } else {
        created++
        const id = uniqueId(inc.name, profiles.map((p) => p.id))
        profiles.push({ ...inc, id })
        currentId = id
      }
    }
    setData({ ...data, currentId, profiles })

    const n = incoming.reduce((sum, p) => sum + p.consumables.length, 0)
    if (incoming.length === 1) {
      return { key: created ? 'import.intoNewProfile' : 'import.intoProfile', params: { n, name: label(incoming[0].name) } }
    }
    return { key: 'import.many', params: { p: incoming.length, n, c: created } }
  }

  return {
    data,
    profile,
    selectProfile,
    createProfile,
    renameProfile,
    deleteProfile,
    saveConsu,
    deleteConsu,
    craftAdd,
    craftSet,
    craftRemove,
    craftClear,
    craftSnapshot,
    craftRestore,
    applyImport,
  }
}

export type AppActions = ReturnType<typeof useAppData>
