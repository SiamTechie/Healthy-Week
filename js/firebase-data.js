// ─── Firebase & Data SDK Initialization ──────────────────────────────────────

const firebaseConfig = {
    apiKey: "AIzaSyCweOs3FlUJaZ58QkTq7gdUQQQSXc2Znj0",
    authDomain: "healthy-week-3fec3.firebaseapp.com",
    projectId: "healthy-week-3fec3",
    storageBucket: "healthy-week-3fec3.firebasestorage.app",
    messagingSenderId: "90189481415",
    appId: "1:90189481415:web:747f9c2ccc2b11796585e2",
    measurementId: "G-7Z413KWKHE"
};

if (!firebase.apps.length) {
    firebase.initializeApp(firebaseConfig);
}

const db = firebase.firestore();

const dataHandler = {
    onDataChanged(data) {
        allRecords = data;
        updateStats();
        renderRecordsList();
    }
};

// Build dataSdk on top of Firestore
window.dataSdk = {
    init: (handler) => {
        db.collection("records").orderBy("createdAt", "desc").onSnapshot(
            (snapshot) => {
                const data = snapshot.docs.map(doc => {
                    const d = doc.data();
                    d.__backendId = doc.id;
                    if (d.createdAt && d.createdAt.toDate) {
                        d.createdAt = d.createdAt.toDate().toISOString();
                    }
                    return d;
                });
                handler.onDataChanged(data);
            },
            (error) => { console.error("Firestore listening error:", error); }
        );
    },
    create: async (record) => {
        try {
            record.createdAt = firebase.firestore.FieldValue.serverTimestamp();
            const docRef = await db.collection("records").add(record);
            return { isOk: true, id: docRef.id };
        } catch (e) {
            console.error("Create Record Error:", e);
            return { isOk: false, error: e };
        }
    },
    delete: async (record) => {
        try {
            await db.collection("records").doc(record.__backendId).delete();
            return { isOk: true };
        } catch (e) {
            console.error("Delete Record Error:", e);
            return { isOk: false, error: e };
        }
    },
    update: async (record) => {
        try {
            const id = record.__backendId;
            const data = { ...record };
            delete data.__backendId;
            data.updatedAt = firebase.firestore.FieldValue.serverTimestamp();
            await db.collection("records").doc(id).update(data);
            return { isOk: true };
        } catch (e) {
            console.error("Update Record Error:", e);
            return { isOk: false, error: e };
        }
    }
};

// Start listening immediately
console.info("Initializing Firebase Firestore connection...");
window.dataSdk.init(dataHandler);
