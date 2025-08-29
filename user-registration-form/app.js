const express = require('express')
const path = require('path')
const multer = require('multer')
const {body,validationResult} = require('express-validator')
const { errors } = require('console')


const app = express()

app.use(express.urlencoded({extended:true}))
app.use('/uploads',express.static(path.join(__dirname,'public/uploads')))
app.set('view engine','ejs')

const storage = multer.diskStorage({
    destination:(req,file,cb) =>{
        cb(null,'public/uploads/')
    },
    filename:(req,file,cb) =>{
        const uniqueSuffix = Date.now() +'-'+ file.originalname
        cb(null,uniqueSuffix)
    },
})
const upload = multer({
    storage,
    limits:{fileSize:5*1024*1024},
    fileFilter:(req,file,cb) =>{
        if(file.mimetype.startsWith('image/')) cb(null,true)
        else cb(new Error('Only images are allowed'),false)
    }
})

app.get('/' , (req , res)=>{

   res.render('form',{errors:[],data:[],files:[]})
})

app.post(
    '/',
    upload.fields([
        {name:'profilePic',maxCount:1},
        {name:'otherPics',maxCount:5},
    ]),
 [
    body('username').notEmpty().withMessage('Username is required'),
    body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 chars'),
    body('confirmPassword')
      .custom((value, { req }) => value === req.body.password)
      .withMessage('Passwords do not match'),
    body('email').isEmail().withMessage('Enter a valid email'),
    body('gender').notEmpty().withMessage('Please select a gender'),
    body('hobbies').isArray({ min: 1 }).withMessage('Select at least one hobby'),
  ],
  (req, res) => {
    const errors = validationResult(req);
    const data = req.body;

    // Parse uploaded files
    const uploadedFiles = {
      profilePic: req.files['profilePic'] ? req.files['profilePic'][0].filename : null,
      otherPics: req.files['otherPics'] ? req.files['otherPics'].map(f => f.filename) : [],
    };

    if (!errors.isEmpty()) {
      return res.render('form', {
        errors: errors.array(),
        data,
        files: uploadedFiles,
      });
    }

    // Success - render table and allow download
    res.render('success', { data, files: uploadedFiles });
  }
);

// File download route
app.get('/download/:filename', (req, res) => {
  const filePath = path.join(__dirname, 'public/uploads', req.params.filename);
  res.download(filePath);
});

app.listen(3000, () => console.log('Server running on http://localhost:3000'));