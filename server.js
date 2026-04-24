const express = require("express"); 
const http = require("http");
const { Server } = require("socket.io");
const fs = require("fs");

const app = express();   //routing
const server = http.createServer(app);  //create server
const io = new Server(server);  //create socket server(using http server)

app.use(express.static("public"));
let inventory = [];

try {
    const data = fs.readFileSync("inventory.json", "utf-8");
    inventory = JSON.parse(data);
} catch (err) {
    inventory = [];
}
function saveData() {
    fs.writeFileSync("inventory.json", JSON.stringify(inventory, null, 2));
}

io.on('connection', (socket) => { //io listen event
    console.log("User connected");
    socket.emit("loadData", inventory); //send data to new client

    socket.on("addProduct", (data) => {
        inventory.push(data); 
        saveData();
         io.emit("loadData", inventory);
    });
    socket.on("deleteProduct", (index) => {
        inventory.splice(index, 1);
        saveData();
        io.emit("loadData", inventory);
    });
    socket.on("updateProduct", (data) => {
    inventory[data.index] = {
        product: data.product,
        quantity: data.quantity,
        price: data.price
    };
    saveData();
    io.emit("loadData", inventory);
});
});
server.listen(3000, () => {
    console.log("Server running on http://localhost:3000");
});
