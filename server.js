const express=require('express');
const cors=require('cors');
const axios=require('axios');
const app=express();
app.use(cors());
app.use(express.json());
const PI_KEY=process.env.PI_API_KEY;
const PI_URL='https://api.minepi.com/v2';
app.get('/',(req,res)=>res.send('ZARA99+ Serveur OK'));
app.post('/approve',async(req,res)=>{
try{
const {paymentId}=req.body;
await axios.post(`${PI_URL}/payments/${paymentId}/approve`,{},{headers:{Authorization:`Key ${PI_KEY}`}});
res.json({ok:true});
}catch(e){console.log(e.response?.data||e.message);res.status(500).json({ok:false});}
});
app.post('/complete',async(req,res)=>{
try{
const {paymentId,txid}=req.body;
await axios.post(`${PI_URL}/payments/${paymentId}/complete`,{txid},{headers:{Authorization:`Key ${PI_KEY}`}});
res.json({ok:true});
}catch(e){console.log(e.response?.data||e.message);res.status(500).json({ok:false});}
});
const PORT=process.env.PORT||3000;
app.listen(PORT,()=>console.log('Serveur ZARA99+ sur '+PORT));
