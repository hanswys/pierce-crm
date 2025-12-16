import { initializeApp } from 'firebase/app'
import { getStorage, ref, uploadBytes, getDownloadURL } from 'firebase/storage'

// Firebase configuration
// Replace these values with your Firebase project config from:
// Firebase Console > Project Settings > Your apps > Config
const firebaseConfig = {
    apiKey: "AIzaSyAtlUHrktjfKEuhPjq6UbJGCz3VZX5OIus",
    authDomain: "pierce-crm.firebaseapp.com",
    projectId: "pierce-crm",
    storageBucket: "pierce-crm.firebasestorage.app",
    messagingSenderId: "263325990826",
    appId: "1:263325990826:web:2f0042a238d03574f875d3",
    measurementId: "G-72RMD94C15"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig)
const storage = getStorage(app)

/**
 * Upload an ID photo to Firebase Storage
 * @param file - The file to upload (from input or camera)
 * @returns The download URL of the uploaded file
 */
export async function uploadIDPhoto(file: File): Promise<string> {
    // Create a unique filename with timestamp
    const timestamp = Date.now()
    const fileName = `id-photos/${timestamp}-${file.name}`

    const storageRef = ref(storage, fileName)

    // Upload the file
    const snapshot = await uploadBytes(storageRef, file)

    // Get and return the download URL
    const downloadURL = await getDownloadURL(snapshot.ref)
    return downloadURL
}

export { storage }
