import { createServer } from 'vite';
import os from 'os';
import qrcode from 'qrcode-terminal';

function getLocalIp() {
  const interfaces = os.networkInterfaces();
  // Prioritize Wi-Fi or Ethernet
  const order = ['Wi-Fi', 'Ethernet', 'WLAN'];
  
  for (const preferred of order) {
    if (interfaces[preferred]) {
      for (const iface of interfaces[preferred]) {
        if (iface.family === 'IPv4' && !iface.internal) {
          return iface.address;
        }
      }
    }
  }

  // Fallback to any non-internal IPv4
  for (const name of Object.keys(interfaces)) {
    for (const iface of interfaces[name] || []) {
      if (iface.family === 'IPv4' && !iface.internal) {
        return iface.address;
      }
    }
  }

  return 'localhost';
}

async function startHost() {
  const ip = getLocalIp();
  const port = 3000;
  const mobileUrl = `http://${ip}:${port}`;

  console.clear();
  console.log('\x1b[36m%s\x1b[0m', '===============================================================');
  console.log('\x1b[1m\x1b[32m%s\x1b[0m', '   📱 PrismShare Mobile Phone Testing Server');
  console.log('\x1b[36m%s\x1b[0m', '===============================================================\n');

  console.log('\x1b[33m%s\x1b[0m', '👉 Step 1: Make sure your phone is on the same Wi-Fi network.');
  console.log('\x1b[33m%s\x1b[0m', '👉 Step 2: Scan this QR Code with your phone camera:\n');

  qrcode.generate(mobileUrl, { small: true }, (qr) => {
    console.log(qr);
  });

  console.log('\x1b[1m\x1b[36m%s\x1b[0m', `\n🔗 Phone URL:  ${mobileUrl}`);
  console.log('\x1b[90m%s\x1b[0m', `💻 Local PC:   http://localhost:${port}\n`);

  console.log('\x1b[35m%s\x1b[0m', '📲 How to install as a full-screen app on your phone:');
  console.log('   • \x1b[1miPhone (Safari):\x1b[0m Tap Share [↑] -> "Add to Home Screen"');
  console.log('   • \x1b[1mAndroid (Chrome):\x1b[0m Tap Menu [⋮] -> "Install App"\n');

  console.log('\x1b[90m%s\x1b[0m', 'Press Ctrl+C anytime to stop server.\n');
  console.log('\x1b[36m%s\x1b[0m', '---------------------------------------------------------------');

  // Start Vite server
  try {
    const server = await createServer({
      server: {
        host: '0.0.0.0',
        port,
      },
    });

    await server.listen();
  } catch (err) {
    console.error('\x1b[31mError starting server:\x1b[0m', err);
  }
}

startHost();
