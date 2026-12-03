

# Turn everything on at the same time locally
mongod --dbpath ~/data/db & (cd server && node index.js) & (cd client && npm start)

# Turn everything off 

To stop everything, press Ctrl+C for the frontend, then:

pkill -f "node index.js"; pkill mongod

## Force kill a process (Firefox runs at :3000)
### Listen to ports and kill them
lsof -i :3001  
kill -9 $(lsof -t -i :3001)