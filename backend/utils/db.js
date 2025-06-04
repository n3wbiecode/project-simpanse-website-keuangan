let nativeDb;

exports.setNativeDb = (db) => {
  nativeDb = db;
  console.log("nativeDb set:", !!nativeDb, typeof nativeDb.collection);
};

exports.getNativeDb = () => nativeDb;
