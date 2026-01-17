import express from "express"
import path from "path"
import fs from "fs"
import { fileURLToPath } from "url"
import {MongoClient} from "mongodb"
import bodyParser from "body-parser"
const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

const app = express()
app.use(express.json())
const url = "mongodb://admin:password@localhost:27017"
const client = new MongoClient(url)



app.get("/", (req, res) => {
    res.sendFile(path.join(__dirname, "index.html"))
})

app.get('/img',(req,res)=>{
    var img = fs.readFileSync("img.png")
    res.writeHead(200,{'Content-Type':'image/png'})
    res.end(img,'binary')
})

// app.get('/profile',(req,res)=>{
//     var response = res;
//     MongoClient.connect("mongodb://admin:password@localhost:27017",(err,client)=>{
//           if (err) throw err;
//           console.log("YES")
//           var db = client.db('user-account')
//           var q = {userid:1}
//           db.collection('users').findOne(q,(err,result)=>{
//                if (err) throw err;
//                client.close()
//                response.send(result)
//           })
//     })
// })

app.get("/profile", async (req, res) => {
    try {
        await client.connect()
        console.log("YES")

        const db = client.db("user-account")
        //const user = await db.collection("users").findOne({ userid: 1 })
        const user = await db.collection("users").find({}).toArray()


        res.json(user)
    } catch (err) {
        console.error(err)
        res.status(500).send("Database error")
    } finally {
        await client.close()
    }
})


// app.get("/update", async (req, res) => {
//     var userObj = req.body;
//     try {
//         await client.connect()
//         console.log("YES")

//         const db = client.db("user-account")
//         userObj['userid'] = 1
//         var n = {$set:userObj}
//         const user = await db.collection("users").updateOne({ userid: 1 },n,{upsert:true})

//         res.json(user)
//     } catch (err) {
//         console.error(err)
//         res.status(500).send("Database error"+err)
//     } finally {
//         await client.close()
//     }
// })

//app.get("/insert/:name/:age", async (req, res) => {
app.get("/insert", async (req, res) => {
    try {
        //const { name, age } = req.params
        const { id, name, age } = req.query

        await client.connect()
        const db = client.db("user-account")
        const users = db.collection("users")

        const result = await users.insertOne({
            userid:id,
            name: name,
            age: Number(age)
        })

        res.json({
            message: "User inserted successfully",
            insertedId: result.insertedId
        })
    } catch (err) {
        console.error(err)
        res.status(500).send("Database error: " + err.message)
    }
})

app.get("/update", async (req, res) => {
    try {
        //const userObj = {name:"Salah",age:17}//req.body
        const userObj = {age:10}//req.body
        // userObj.userid = 1

         await client.connect()
        console.log("YES")

        const db = client.db("user-account")

        const result = await db.collection("users").updateOne(
            { userid: 2 },
            { $set: userObj },
            { upsert: true }
        )

        res.json(result)
    } catch (err) {
        console.error(err)
        res.status(500).send("Database error: " + err.message)
    }
})

app.listen(3000, () => {
    console.log("running at Port 3000")
})