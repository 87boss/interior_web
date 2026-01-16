import { storage } from "./firebase";
import { ref, uploadBytes, getDownloadURL } from "firebase/storage";

export async function uploadImage(file: File, path: string = "products"): Promise<string> {
  if (!file) throw new Error("No file provided");
  
  const filename = `${Date.now()}_${file.name.replace(/\s/g, "_")}`;
  const storageRef = ref(storage, `${path}/${filename}`);
  
  const snapshot = await uploadBytes(storageRef, file);
  const downloadURL = await getDownloadURL(snapshot.ref);
  
  return downloadURL;
}
