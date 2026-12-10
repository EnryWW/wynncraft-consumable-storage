// Toàn bộ dữ liệu + các thao tác; mọi thay đổi tự lưu vào localStorage
import { useCallback, useEffect, useMemo, useState } from 'react'
import { uniqueId } from '../lib/format'
import { loadData, mergeConsumables, newProfile, saveData, type Imported } from '../lib/storage'
import type { AppData, Consu, Profile } from '../types'

export function useAppData() {
  const [data, setData] = useState<AppData>(loadData)

  useEffect(() => saveData(data), [data])

  const profile = useMemo(
    () => data.profiles.find((p) => p.id === data.currentId) ?? data.profiles[0],
    [data],
  )

  // Sửa profile đang mở
  const updateProfile = useCallback((fn: (p: Profile) => Profile) => {
    setData((d) => ({ ...d, profiles: d.profiles.map((p) => (p.id === d.currentId ? fn(p) : p)) }))
  }, [])

  /* ---------- Profile ---------- */
  const selectProfile = (id: string) => setData((d) => ({ ...d, currentId: id }))

  const createProfile = (name: string) =>
    setData((d) => {
      const p = newProfile(name, [], d.profiles.map((x) => x.id))
      return { ...d, currentId: p.id, profiles: [...d.profiles, p] }
    })

  const renameProfile = (name: string) => updateProfile((p) => ({ ...p, name }))

  const deleteProfile = () =>
    setData((d) => {
      const rest = d.profiles.filter((p) => p.id !== d.currentId)
      const profiles = rest.length ? rest : [newProfile('Mặc định')]
      return { ...d, currentId: profiles[0].id, profiles }
    })

  /* ---------- Consu ---------- */
  // Lưu consu: có id → sửa, chưa có → thêm mới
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

  /* ---------- Craft ---------- */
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
  const craftClear = () => updateProfile((p) => ({ ...p, craft: [] }))

  /* ---------- Nhập file ----------
   * File có tên profile → gộp vào profile trùng tên (không phân biệt hoa thường),
   *                        chưa có thì tạo profile mới.
   * File không có tên (chỉ là danh sách consu) → gộp vào profile đang mở.
   * Gộp: consu trùng id thì ghi đè, consu mới thì thêm. Trả về câu thông báo. */
  const applyImport = (imp: Imported): string => {
    if (imp.kind === 'consumables' && !imp.name) {
      updateProfile((p) => ({ ...p, consumables: mergeConsumables(p.consumables, imp.consumables) }))
      return `Đã nhập ${imp.consumables.length} consu vào "${profile.name}"`
    }
    const incoming = imp.kind === 'backup' ? imp.profiles : [newProfile(imp.name, imp.consumables)]
    const key = (name: string) => name.trim().toLowerCase()
    // Tính kết quả từ dữ liệu hiện tại trước, rồi mới cập nhật state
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
      return `Đã nhập ${n} consu vào profile "${incoming[0].name}"${created ? ' (profile mới)' : ''}`
    }
    return `Đã nhập ${incoming.length} profile (${n} consu), trong đó ${created} profile mới`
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
    applyImport,
  }
}

export type AppActions = ReturnType<typeof useAppData>
