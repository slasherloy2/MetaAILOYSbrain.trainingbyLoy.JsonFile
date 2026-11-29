const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const fs = require('fs');
const app = express();
app.use(cors());
app.use(bodyParser.json());

const brain = JSON.parse(fs.readFileSync('./LOYSBRAINtoAImeta.json','utf8'));
const kb = brain.meta_ai_training.knowledge_base;

function findReply(text){
  const t = (text || "").toLowerCase();
  for(let item of kb){
    if(item.training_phrases.some(p=> t.includes(p.toLowerCase()))){
      return item.response;
    }
  }
  return kb.find(x=>x.intent==='default_fallback').response;
}

app.get('/',(req,res)=>res.send('LOYS AI BOT v2.0 Running - Brain Loaded: ' + kb.length + ' intents'));

app.post('/chat',(req,res)=>{
  const msg = req.body.message || '';
  res.json({reply: findReply(msg)});
});

// Para sa 【entity-ManyChat¦canonical_name=ManyChat】 External Request
app.post('/webhook',(req,res)=>{
  const msg = req.body.message || req.body.text || req.body.last_input_text || '';
  res.json({
    version: "v2",
    content: { messages: [{type: "text", text: findReply(msg)}] }
  });
});

app.post('/train',(req,res)=>res.json({status:'brain loaded', count: kb.length}));

const PORT = process.env.PORT || 10000;
app.listen(PORT,()=>console.log('LOYS Running on '+PORT+' - '+kb.length+' intents'));
