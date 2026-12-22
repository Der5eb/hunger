import imageCompression from 'browser-image-compression'
import { supabase } from './supabase'

// Das Foto wird verkleinert und neu gezeichnet. Dabei fällt auch die HDR-Schicht von Handyfotos weg.
async function upload(file) {
  const compressed = await imageCompression(file, {
    maxSizeMB: 0.5,
    maxWidthOrHeight: 1200,
    fileType: 'image/webp',
    useWebWorker: true,
  })
  const fileName = `${Date.now()}.webp`
  const bucket = supabase.storage.from('recipe-images')
  const { error } = await bucket.upload(fileName, compressed)
  if (error) throw error
  return bucket.getPublicUrl(fileName).data.publicUrl
}

// Entwurf und fertiges Rezept nutzen dasselbe Foto, es wird nur einmal hochgeladen.
const uploads = new WeakMap()

export function uploadImage(file) {
  if (!uploads.has(file)) {
    uploads.set(file, upload(file).catch(error => {
      uploads.delete(file) // beim nächsten Mal neu versuchen
      throw error
    }))
  }
  return uploads.get(file)
}
