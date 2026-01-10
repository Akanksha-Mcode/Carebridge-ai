import { auth, db } from "./firebaseConfig";
import {
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
} from "firebase/auth";
import {
  doc,
  setDoc,
  addDoc,
  collection,
  serverTimestamp,
} from "firebase/firestore";

/* ---------- AUTH ---------- */
export const signupUser = async (
  email: string,
  password: string,
  role: "patient" | "caregiver"
) => {
  try {
    const res = await signInWithEmailAndPassword(auth, email, password);
    return res.user;
  } catch (err: any) {
    if (err.code === "auth/user-not-found") {
      const res = await createUserWithEmailAndPassword(auth, email, password);
      await setDoc(doc(db, "users", res.user.uid), {
        email,
        role,
        createdAt: serverTimestamp(),
      });
      return res.user;
    }
    throw err;
  }
};

/* ---------- MEDICINE ---------- */
export const saveMedicineStatus = async (
  userId: string,
  taken: boolean
) => {
  await addDoc(collection(db, "medications"), {
    userId,
    taken,
    createdAt: serverTimestamp(),
  });
};
export { auth, db };
