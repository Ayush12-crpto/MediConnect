import express from 'express'
import cors from 'cors'
import 'dotenv/config'
import connectDB from './config/mongodb.js'
import connectCloudinary from './config/cloudinary.js'
import adminRouter from './routes/adminRoute.js'
import doctorRouter from './routes/doctorRoute.js'
import userRouter from './routes/userRoute.js'


//app config
const app=express()
const port=process.env.PORT || 4001
connectCloudinary()

//middlewares
app.use(express.json())
app.use(cors())

app.get('/',(req,res)=>{
    res.send('API is working')
})

// Ensure MongoDB is connected before handling API routes (essential on serverless)
app.use(async (req, res, next) => {
    try {
        await connectDB()
        next()
    } catch (error) {
        console.error('MongoDB connection error:', error.message)
        res.status(500).json({ success: false, message: 'Database connection failed: ' + error.message })
    }
})

//api endpoint
app.use('/api/admin',adminRouter)
//localhost:4000/api/admin/addDoctor
app.use('/api/doctor',doctorRouter)
app.use('/api/user',userRouter)

if (!process.env.VERCEL) {
    connectDB()
        .then(() => {
            app.listen(port,()=>console.log("server started", port))
        })
        .catch((err) => {
            console.error('Failed to connect to MongoDB on startup:', err.message)
            app.listen(port,()=>console.log("server started without DB", port))
        })
}

export default app