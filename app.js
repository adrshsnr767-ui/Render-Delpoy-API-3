require("dotenv").config();
const express = require("express");
app = express();
const databaseConnect = require("./database/index");
const Product = require("./modules/productModule");
const User = require("./modules/userModule");
const jwt = require("jsonwebtoken");
const cookieParser = require('cookie-parser');
const verifyLoginToken = require("./middlewares/verifyLoginToken");
const port = process.env.PORT;
app.use(express.json());
app.use(cookieParser());
databaseConnect();

app.get('/', (req, res) => {
  res.send('helloworld')
});

// get all product searrch limit and skip 
app.get("/product", async (req, res) => {
  try {
    const { q } = req.query;
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 3;
    const skip = (page - 1) * limit;

    const filter = q ? { name: { $regex: q, $options: "i" } } : {};
    const product = await Product.find(filter).skip(skip).limit(limit);
    res.status(200).json({
      message: "Product Fetched Sucessfully",
      data: product,
    });
  } catch (error) {
    res.status(500).json({
      message: "Failed to Fetch Product ",
      error: error.message,
    });
  }
});


// add product
app.post("/product", verifyLoginToken, async (req, res) => {
  try {
    const { name, price, description, category } = req.body;
    const product = await Product.create({
      name,
      price,
      description,
      category,
    });
    res.status(200).json({
      message: "product created sucessfully",
      data: product,
    });
  } catch (error) {
    res.status(500).json({
      message: "failed to add product ",
      error: error.message,
    });
  }
});

// regiser user
app.post("/signIn", async (req, res) => {
  try {
    const { name, email, password, role } = req.body;
    const user = await User.create({ name, email, password, role });
    res.status(200).json({
      message: "User Sucessfully Register",
      data: user,
    });
  } catch (error) {
    res.status(500).json({
      message: "User alrready exists ",
      //   error: error.message,
    });
  }
});


// login generate token and validate token
app.post("/login", async (req, res) => {
  try {
    const { email } = req.body;
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(404).json({
        message: "user not Found Please Login",
      });
    }
    const token = jwt.sign({id:user._id ,role:user.role}, process.env.JWT_SECRETE_KEY , {expiresIn:"1d"});
    res.cookie('loginToken' , token , {
          httpOnly: true,
      secure: false,      
      sameSite: 'lax',
      maxAge: 24 * 60 * 60 * 1000
    })
    res.status(201).json({
      mesasge: "login Sucess full",
      data: user,
      token:token
    });
  } catch (error) {
    res.status(500).json({
      message: "failed to login ",
      error: error.message,
    });
  }
});

app.listen(port, () => {
  console.log(`server is running on port ${port}`);
});
