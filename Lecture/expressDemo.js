
const express = require("express");

const app = express();

function defaultRoute(res,req) {
  // res.send("This is the bydefault ....");
  res.send("Second Time Changed");
}

app.get("/", (req, res) => {
    
    defaultRoute(res, req);
    
});
app.post("/about", (req, res) => {
    //draw the about page which contains the information about the cloth website with cloth images and description of the cloth website
    res.send("This is the about page for the cloth website");
    

});

app.listen(3000, () => {
  console.log("Server is running on port 3000");
});
