

export interface Book {
    id: number;
    name: string;
    content: string;
    lastPageRead: number;
    totalPages?: number;
    uploadedAt: Date;
    lastOpenedAt: Date;
    language?: string;
}

enum Indexes {
    LAST_OPENED = 'lastOpenedIndex',
    NAME = 'nameIndex'
}


const dbName = 'AI-PDFs';
const bookStoreName = 'books'

function openDB(): Promise<IDBDatabase> {
    return new Promise((resolve, reject) => {
        const dbEvents = indexedDB.open(dbName, 3);
        

        dbEvents.onerror = (err) => { reject(err) }

        dbEvents.onsuccess = (ev) => {             
            
            const db = (ev.target as IDBOpenDBRequest).result;
            resolve((ev.target as IDBOpenDBRequest).result);
            
        }

        dbEvents.onupgradeneeded = (event: IDBVersionChangeEvent) => {
            const db = (event.target as IDBOpenDBRequest).result;
            
            if (!db.objectStoreNames.contains(bookStoreName)) { // version 1
                db.createObjectStore(bookStoreName, { autoIncrement: true, keyPath: 'id' })
                
            }

            const theBookStore = (event.target as IDBOpenDBRequest).transaction.objectStore(bookStoreName);

            if (!theBookStore.indexNames.contains(Indexes.LAST_OPENED)) { // version 2 that had to become 3 somehow
                theBookStore.createIndex(Indexes.LAST_OPENED, 'lastOpenedAt', { unique: false })
                theBookStore.createIndex(Indexes.NAME, 'name', { unique: false })
            }

        }
    })
}

export function createBook(book: Omit<Book, 'id'>) : Promise<IDBValidKey> {
    return new Promise((resolve, reject) => openDB().then((db) => {
        const transaction = db.transaction([bookStoreName], 'readwrite');
        const store = transaction.objectStore(bookStoreName);
        
        const request = store.add(book);

        request.onerror = (err) => reject(err);
        request.onsuccess = () => resolve(request.result); 

    }).catch(err => reject(err)));
}

export function getBooks() : Promise<Book[]> {
    return new Promise((resolve, reject) => openDB().then(db => {
        const transaction = db.transaction([bookStoreName], 'readwrite');
        const store = transaction.objectStore(bookStoreName);
        const results = [] as Book[];

        const index = store.index(Indexes.LAST_OPENED)

        const request = index.openCursor(null, 'prev');


        request.onerror = (err) => reject(err);
        request.onsuccess = (event) => {
            const cursor = (event.target as IDBRequest<IDBCursorWithValue>).result;
            if (cursor) {
                results.push({...cursor.value, content: ''})                
                cursor.continue();
            } else {
                resolve(results);
            }
        }

    }).catch(err => reject(err)));
}

export function getBookById(id: number) : Promise<Book> {
    return new Promise((resolve, reject) => openDB().then(db => {
        const transaction = db.transaction([bookStoreName], 'readonly');
        const store = transaction.objectStore(bookStoreName);

        const request = store.get(id);



        request.onerror = (err) => reject(err);
        request.onsuccess = () => resolve(request.result as Book);

    }).catch(err => reject(err)));    
}

export function deleteBookById(id: number) {
    return new Promise((resolve, reject) => openDB().then(db => {
        const transaction = db.transaction([bookStoreName], 'readwrite');
        const store = transaction.objectStore(bookStoreName);

        const request = store.delete(id);



        request.onerror = (err) => reject(err);
        request.onsuccess = () => resolve(true);

    }).catch(err => reject(err)));    
}

export function updateBook(book: Book) {
    return new Promise((resolve, reject) => openDB().then(db => {
        const transaction = db.transaction([bookStoreName], 'readwrite');
        const store = transaction.objectStore(bookStoreName);

        const request = store.put(book);



        request.onerror = (err) => reject(err);
        request.onsuccess = () => resolve(request.result);

    }).catch(err => reject(err)));      
}