require('dotenv').config()

const express = require('express')
const app = express()
const fileUpload = require('express-fileupload')

app.set('view engine', 'ejs')
app.use(express.urlencoded({extended:false}))

app.use(fileUpload({
  useTempFiles: true,
  tempFileDir: '/tmp/'
}));

const cloudinary = require('cloudinary').v2
function connectCloudinary() {
  try {
    cloudinary.config({
      cloud_name: process.env.CLOUDINARY_NAME,
      api_key: process.env.CLOUDINARY_KEY,
      api_secret: process.env.CLOUDINARY_SECRET
    });
    console.log("Cloudinary connected successfully.");
  } catch (error) {
    console.error("Failed to connect to Cloudinary:", error.message);
  }
}

const uploadImageToCloudinary = async (file) => {
  try {
    const result = await cloudinary.uploader.upload(file.tempFilePath, { folder: 'student' });
    console.log(result);
    return { url: result.secure_url, public_id: result.public_id };
  } catch (error) {
   throw new Error(`Error uploading image to Cloudinary: ${error.message}`);
  }
};

let students = [];

app.get('/', (req, res) => {
  return res.render('home',{students });
});

app.get('/upload', (req, res) => {
  return res.render('upload');
});

app.post('/upload', async (req, res) => {
  console.log(req.body);
  console.log(req.files);
  let image = await uploadImageToCloudinary(req.files.photo);
  // further logic goes here
  //cloudinary.v2.uploader.upload("/home/my_image.jpg", {upload_preset: "my_preset"}, (error, result)=>{
//   console.log(result, error);
// });
  students.push({
    name:req.body.name,
    photo:image.url
  })
  return res.redirect('/')
});
app.listen(3000, () => {
  console.log("server started at port 3000");
  connectCloudinary()
});