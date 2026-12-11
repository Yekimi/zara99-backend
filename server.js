const express = require('express');
const cors = require('cors');
const StellarSdk = require('@stellar/stellar-sdk');
const app = express();
app.use(cors());
app.use(express.json());

// 10 places au début, comme Home Market
let placesRestantes = 10;
let dejaRecu = []; // liste des usernames qui ont déjà reçu

const server = new StellarSdk.Horizon.Server('https://api.testnet.minepi.com');
const APP_SECRET = process.env.APP_WALLET_SECRET; // à mettre dans Render, jamais dans le code !

app.get('/', (req, res) => res.send('ZARA99+ backend OK'));

app.get('/places', (req, res) => {
  res.json({ placesRestantes });
});

app.post('/claim-test-pi', async (req, res) => {
  const { username, wallet } = req.body;
  if (!username || !wallet) return res.json({ success: false, message: 'Il manque username ou wallet' });
  if (dejaRecu.includes(username)) return res.json({ success: false, message: 'Tu as déjà reçu ton 1 Test-Pi' });
  if (placesRestantes <= 0) return res.json({ success: false, message: 'Plus de places' });

  try {
    const sourceKeys = StellarSdk.Keypair.fromSecret(APP_SECRET);
    const account = await server.loadAccount(sourceKeys.publicKey());
    const fee = await server.fetchBaseFee();
    const tx = new StellarSdk.TransactionBuilder(account, { fee, networkPassphrase: StellarSdk.Networks.TESTNET })
      .addOperation(StellarSdk.Operation.payment({
        destination: wallet,
        asset: StellarSdk.Asset.native(),
        amount: '1'
      }))
      .setTimeout(60)
      .build();
    tx.sign(sourceKeys);
    await server.submitTransaction(tx);

    dejaRecu.push(username);
    placesRestantes--;
    res.json({ success: true, message: '1 Test-Pi envoyé !', placesRestantes });
  } catch (e) {
    console.log(e);
    res.json({ success: false, message: 'Erreur envoi, vérifie App Wallet Testnet dans develop.pi' });
  }
});

const PORT = process.env.PORT || 10000;
app.listen(PORT, () => console.log('Serveur sur ' + PORT));
