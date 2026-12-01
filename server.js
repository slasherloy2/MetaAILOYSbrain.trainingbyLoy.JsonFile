const express = require('express');
const axios = require('axios');
require('dotenv').config();

const app = express();
app.use(express.json());

const PAGE_ACCESS_TOKEN = process.env.PAGE_ACCESS_TOKEN;
const VERIFY_TOKEN = process.env.VERIFY_TOKEN || 'loys123';

// Para sa imong website chat - ayaw tangtanga
app.get('/', (req, res) => {
  res.send('LOYS Bot is running!');
});

// 1. VERIFY WEBHOOK - Para mo-green sa Meta
app.get('/webhook', (req, res) => {
  const mode = req.query['hub.mode'];
  const token = req.query['hub.verify_token'];
  const challenge = req.query['hub.challenge'];

  if (mode === 'subscribe' && token === VERIFY_TOKEN) {
    console.log('WEBHOOK VERIFIED');
    res.status(200).send(challenge);
  } else {
    res.sendStatus(403);
  }
});

// 2. DAWAT OG MESSAGE GIKAN SA MESSENGER
app.post('/webhook', (req, res) => {
  const body = req.body;
  if (body.object === 'page') {
    body.entry.forEach(entry => {
      const webhook_event = entry.messaging[0];
      const sender_psid = webhook_event.sender.id;
      if (webhook_event.message && webhook_event.message.text) {
        handleMessage(sender_psid, webhook_event.message.text);
      }
    });
    res.status(200).send('EVENT_RECEIVED');
  } else {
    res.sendStatus(404);
  }
});

// 3. UTUK SA LOYS - BISAYA LOGIC
async function handleMessage(sender_psid, received_text) {
  let text = received_text.toLowerCase();
  let response = "";

  if (text.includes('los') || text.includes('pula') || text.includes('walay internet') || text.includes('wala')) {
    response = `Kumusta boss, sorry kaayo sa problema. 😔\n\nPalihug check lang:\n1. Pula ba ang LOS light sa modem?\n2. Kung pula, ayaw sa hilabti, naay putol sa fiber sa inyong area.\n3. Kung green tanan pero walay internet, palihug restart sa modem 1 minute dayon on balik.\n\nPaki-send lang sa inyong Full Name ug Barangay sa Bilar para ma-check namo dayon.`;
  } else if (text.includes('install') || text.includes('pa-install') || text.includes('pa taod') || text.includes('fiber')) {
    response = `Yes boss, naa tay Fiber Install sa Bilar! 🔥\n\nPaki-send lang:\n1. Full Name\n2. Barangay / Landmark\n3. Contact Number\n\nMo-reply si Admin Loy para sa schedule ug presyo. Salamat sa pag salig sa LOYS!`;
  } else if (text.includes('bayad') || text.includes('payment') || text.includes('gcash') || text.includes('load')) {
    response = `Salamat boss! 🙏\n\nPara sa payment, palihug send lang sa screenshot sa inyong bayad diri para ma-verify ni Admin Loy. Ayaw kalimot butangi og inyong Full Name ug Account Number.`;
  } else if (text.includes('kumusta') || text.includes('hello') || text.includes('hi') || text.includes('hello')) {
    response = `Kumusta boss! Welcome sa LOYS Pisowifi Fibernetworks! 👋\n\nUnsa imong panginahanglan karon?\n1. Pa-install og Fiber\n2. Walay Internet / Pula ang LOS\n3. Bayad / Load\n\nI-type lang ang numero o ang problema, tabangan tika.`;
  } else {
    response = `Noted na boss, gi-forward na nako imong message kang Admin Loy. Palihug wait lang gamay, mo-reply siya dayon.\n\nKung emergency nga walay internet, paki-send lang sa inyong Name ug Barangay.`;
  }

  // 4. SEND BACK SA MESSENGER
  try {
    await axios.post(`https://graph.facebook.com/v18.0/me/messages?access_token=${PAGE_ACCESS_TOKEN}`, {
      recipient: { id: sender_psid },
      message: { text: response }
    });
    console.log('Sent to:', sender_psid);
  } catch (err) {
    console.log('Error sending:', err.response?.data);
  }
}

const PORT = process.env.PORT || 10000;
app.listen(PORT, () => console.log(`LOYS Bot running on port ${PORT}`));
