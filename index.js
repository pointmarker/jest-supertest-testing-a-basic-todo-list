//.env dosyasındaki değişkenleri kullanabilmek için
require("dotenv").config();
//express uygulaması yaratımı
const express = require('express')
const app = express();

//mongoose kullanmak için
const mongoose = require("mongoose")
//todo dosyasını kullanmak için yaratılan değişken
const Todo = require("./models/ToDo")
//dosya yolunu uygulamaya tanıtmak için 
const path = require("path")

app.use(express.static(path.join(__dirname,"public")));
//verileri okuyabilmek için 
app.use(express.json()) 
app.use(express.urlencoded({extended:true}))



//mongodb ile bağlantı kurulması için eğer test değilse
if(process.env.NODE_ENV !== 'test'){
    mongoose.connect(process.env.MONGO_URI)
    .then(() => console.log("mongoDB connected"))
    .catch(err => console.error("mongoDB not connected:", err));
}


//taskların clienta sunulduğu sayfa
app.get("/pages/todo", async(req,res) => {
    res.sendFile(path.join(__dirname,"public","pages","todo.html"))
})

//taskların dbden çekilip döndürüldüğü url
app.get("/api/todo", async(req,res) => {
    const todo = await Todo.find()
    res.status(200).json(todo)
})

//task eklemek için kullanılacak istek
app.post("/api/todo",async (req,res) => {
    const {title,description, completed ,createdAt} = req.body
    const task = await Todo.addNote(title,description, completed,createdAt)

    res.status(200).json(task)
})

//sadece bir taskın gösterileceği ekran
app.get("/pages/todo/:id",async(req,res)=> {
    res.sendFile(path.join(__dirname,"public","pages","todo.html"))
})
//sadece bir task alınması gereken api konumu
app.get("/api/todo/:id", async(req,res) => {
    try {
        const targetTask = await Todo.findById(req.params.id)
        if(!targetTask) return res.status(404).json({error: "task not found"})

        res.status(200).json(targetTask)
    } catch (error) {
        res.status(500).json({error: "internal server error"})
    }
    
})

//task düzenlemek için kullanılacak endpoint
app.put("/api/todo/:id",async(req,res) => {
    try {
        const updated = await Todo.findByIdAndUpdate(
            req.params.id,
            {title: req.body.title},
            {new:true}
        )

        if(!updated) return res.status(404).json({error: "task not found"})
        res.status(200).json({message: "task changed"})
    } catch (error) {
        res.status(500).json({error: "internal server error"})
    }

}) 

//task silmek için kullanılacak istek
app.delete("/api/todo/:id", async(req,res) => {
    try {
        const response = await Todo.deleteOne({_id: req.params.id})
        if(response.deletedCount === 0) res.status(404).json({error: 'bad request error'})
        res.status(200).json({message: "todo deleted"})
    } catch (error) {
        console.error("delete isteğinde sorun", error)
        res.status(500).json({error: "internal server error"})
    }
})

module.exports = app;