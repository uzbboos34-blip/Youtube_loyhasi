import express from "express";
import { config } from "dotenv";
import { join } from "path";
import fileUpload from "express-fileupload";
import indexRouter from "./routers/index.js";
import nodemailer from "nodemailer";
import cors from "cors";
import fs from "fs";
config()

const server = express()
server.use(express.json())
server.use(cors())
server.use(fileUpload())

server.use(indexRouter.userRouter)
server.use(indexRouter.fileRouter)

const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
        user: "uzbboos34@gmail.com",
        pass: "kykm zvrm taqj dhni"
    }
})

server.post('/send', async(req, res) => {
    const { email} = req.body;
    
    const otp = Math.floor(Math.random() * 1000000)
    await transporter.sendMail({
        from: '"Notification" <uzbboos34@gmail.com>',
        to:email,
        subject: "Tadiqlash kodi",
        html:  `<h2>${otp}</h2>`
    })

    const data = fs.readFileSync(join(process.cwd(), "src", "database", "otp.json"), "utf-8")
    let otps = JSON.parse(data)

    let newOtp = {
        otp,
        email,
        expire: new Date().getTime() + 120000 * 5
    }
    otps.push(newOtp)

    fs.writeFileSync(join(process.cwd(), "src", "database", "otp.json"), JSON.stringify(otps, null, 4));       


    return res.status(200).json({
        status:200,
        message:"Tadiqlash kodi yuborildi"
    })
})  
server.use((error, req, res, next)=>{
    if (error.status && error.status < 500) {
        return res.status(error.status).json({
            status:error.status,
            message:error.message,
            name:error.name
        })
    }else{
        const existText = `[${new Date().toISOString()}]--${req.method}--${req.url}--${error}\n`
        fs.appendFileSync(join(process.cwd(),"src","logs","logger.txt"),existText)
        return res.status(500).json({
            status:500,
            message:"InternalServerError"
        })
    }
})

server.listen(process.env.PORT, () => console.log("Server is running..."))