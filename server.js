import express from "express";
import dns from "dns/promises";

const app = express();
const PORT = 3000;

const dominiosTemporales = [
"mailinator.com",
"tempmail.com",
"10minutemail.com",
"guerrillamail.com",
"yopmail.com"
];

function validarFormato(email){
 const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
 return regex.test(email);
}

function esTemporal(email){
 const dominio = email.split("@")[1];
 return dominiosTemporales.includes(dominio);
}

async function tieneMX(email){
 const dominio = email.split("@")[1];

 try{
   const registros = await dns.resolveMx(dominio);
   return registros.length > 0;
 }catch{
   return false;
 }
}

app.get("/verificar-email", async (req,res)=>{

 const email = req.query.email;

 if(!email){
   return res.json({valido:false,motivo:"no_email"});
 }

 if(!validarFormato(email)){
   return res.json({valido:false,motivo:"formato_invalido"});
 }

 if(esTemporal(email)){
   return res.json({valido:false,motivo:"email_temporal"});
 }

 const mx = await tieneMX(email);

 if(!mx){
   return res.json({valido:false,motivo:"dominio_sin_correo"});
 }

 res.json({valido:true,motivo:"email_probablemente_valido"});

});

app.listen(PORT, ()=>{
 console.log("Servidor funcionando en puerto "+PORT);
});