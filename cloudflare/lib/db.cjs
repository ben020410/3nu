let current;
exports.use=s=>current=s
exports.DatabaseSync=class {
 constructor(){this.s=current}
 tx(f){return this.s.transactionSync(f)}
 exec(q){this.s.sql.exec(q).toArray()}
 prepare(q){
 const query=(...a)=>this.s.sql.exec(q,...a.map(x=>Buffer.isBuffer(x)?Uint8Array.from(x).buffer:x))
 return {get:(...a)=>query(...a).toArray()[0],all:(...a)=>query(...a).toArray(),run:(...a)=>{let c=query(...a);c.toArray();return {changes:c.rowsWritten,lastInsertRowid:this.s.sql.exec('select last_insert_rowid() id').one().id}}}
 }
 close(){}
}
