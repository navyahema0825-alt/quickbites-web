import { useState } from 'react'
import toast from 'react-hot-toast'
import { api, errMsg } from '../app/api'
import { FoodImg } from './ui'

// Uploads to POST /api/upload and returns the URL via onChange
export default function ImageUpload({ value, onChange }) {
  const [busy, setBusy] = useState(false)
  const upload = async (e) => {
    const file = e.target.files[0]
    if (!file) return
    const fd = new FormData()
    fd.append('image', file)
    setBusy(true)
    try {
      const { data } = await api.post('/upload', fd)
      onChange(data.data.url)
    } catch (err) {
      toast.error(errMsg(err))
    }
    setBusy(false)
  }
  return (
    <div className="flex items-center gap-3">
      <FoodImg src={value} alt="preview" className="h-16 w-16 rounded-lg" />
      <label className="btn-outline cursor-pointer">
        {busy ? 'Uploading…' : 'Choose image'}
        <input type="file" accept="image/*" className="hidden" onChange={upload} disabled={busy} />
      </label>
    </div>
  )
}
