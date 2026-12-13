

# Turn everything on at the same time locally
    mongod --dbpath ~/data/db & (cd server && node index.js) & (cd client && npm start)

# Turn everything off 

    To stop everything, press Ctrl+C for the frontend, then:
    pkill -f "node index.js"; pkill mongod

    ## Force kill a process (Firefox runs at :3000)
    ### Listen to ports and kill them
    lsof -i :3001  
    kill -9 $(lsof -t -i :3001)
    kill -9 $(lsof -t -i :5001)

# Database command 

    brew services start mongodb-community

    Using `mongosh`:

    ```js
    // List databases
    show dbs            // or: show databases

    // Switch to a database
    use myDatabase

    // List collections
    show collections

    // View contents of a collection
    db.myCollection.find()              // first 20 docs
    db.myCollection.find().pretty()     // formatted (default in mongosh)
    db.myCollection.find({ name: "Ana" })   // filter
    db.myCollection.findOne()           // a single doc
    db.myCollection.countDocuments()    // count
    db.myCollection.find().limit(5)     // limit results
    ```


    In the shell, type `it` to see more results. Note: `show dbs` only lists databases that contain data.


    **GUI alternative:** MongoDB Compass lets you browse databases, collections, and documents visually.