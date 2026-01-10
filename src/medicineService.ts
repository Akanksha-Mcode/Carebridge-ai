import { db } from "./firebaseConfig";
import { doc, setDoc, updateDoc } from "firebase/firestore";

export const saveMedicine = async (
  userId: string,
  medicineId: string,
  data: {
    name: string;
    time: string;
    taken: boolean;
  }
) => {
  await setDoc(doc(db, "medicines", userId, "items", medicineId), data);
};

export const markMedicineTaken = async (
  userId: string,
  medicineId: string
) => {
  await updateDoc(doc(db, "medicines", userId, "items", medicineId), {
    taken: true,
  });
};
