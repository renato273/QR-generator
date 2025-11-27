const express = require('express');
const QRCode = require('qrcode');
const sharp = require('sharp');
const path = require('path');
const fs = require('fs');
const multer = require('multer');
const db = require('../database/db');
const { authenticate } = require('../middleware/auth');

const router = express.Router();

// Configurar multer para subir imágenes
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadDir = path.join(__dirname, '../uploads');
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, 'qr-image-' + uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({
  storage: storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB
  fileFilter: (req, file, cb) => {
    const allowedTypes = /jpeg|jpg|png|gif/;
    const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = allowedTypes.test(file.mimetype);
    
    if (mimetype && extname) {
      return cb(null, true);
    } else {
      cb(new Error('Solo se permiten imágenes (jpeg, jpg, png, gif)'));
    }
  }
});

// Función para generar QR con imagen central
async function generateQRWithImage(data, imagePath = null, format = 'png') {
  const qrSize = 500;
  const margin = 40;
  const imageSize = 120; // Tamaño de la imagen central (aumentado)
  const totalSize = qrSize + margin * 2;

  if (format === 'svg') {
    // Generar SVG del QR
    let qrSvg = await QRCode.toString(data, { 
      type: 'svg', 
      margin: 2, 
      errorCorrectionLevel: 'H',
      width: qrSize
    });

    // Si hay imagen central, añadirla al SVG
    if (imagePath && fs.existsSync(imagePath)) {
      try {
        // Convertir imagen a base64
        const imageBuffer = await sharp(imagePath)
          .resize(imageSize, imageSize, {
            fit: 'cover',
            position: 'center'
          })
          .png()
          .toBuffer();
        
        const imageBase64 = imageBuffer.toString('base64');
        const imageDataUrl = `data:image/png;base64,${imageBase64}`;

        // Calcular posición central
        const centerX = margin + qrSize / 2 - imageSize / 2;
        const centerY = margin + qrSize / 2 - imageSize / 2;

        // Crear SVG con fondo blanco y márgenes
        const svgWidth = totalSize;
        const svgHeight = totalSize;

        // Extraer el contenido del SVG del QR (sin las etiquetas svg)
        const qrSvgContent = qrSvg.replace(/<svg[^>]*>/, '').replace('</svg>', '').trim();
        
        // Radio para bordes redondeados (debe coincidir con el PNG)
        const borderRadius = 15;

        // Crear nuevo SVG con fondo, QR y imagen central con bordes redondeados
        qrSvg = `<?xml version="1.0" encoding="UTF-8"?>
<svg width="${svgWidth}" height="${svgHeight}" xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink">
  <defs>
    <clipPath id="roundedImage">
      <rect x="0" y="0" width="${imageSize}" height="${imageSize}" rx="${borderRadius}" ry="${borderRadius}"/>
    </clipPath>
  </defs>
  <rect width="${svgWidth}" height="${svgHeight}" fill="white"/>
  <g transform="translate(${margin},${margin})">${qrSvgContent}</g>
  <rect x="${centerX - 5}" y="${centerY - 5}" width="${imageSize + 10}" height="${imageSize + 10}" fill="white" rx="${borderRadius + 2}" ry="${borderRadius + 2}"/>
  <g transform="translate(${centerX},${centerY})">
    <image x="0" y="0" width="${imageSize}" height="${imageSize}" href="${imageDataUrl}" clip-path="url(#roundedImage)"/>
  </g>
</svg>`;
      } catch (error) {
        console.error('Error al añadir imagen central al SVG:', error);
        // Si hay error, retornar SVG sin imagen central pero con márgenes
        const svgWidth = totalSize;
        const svgHeight = totalSize;
        const qrSvgContent = qrSvg.replace(/<svg[^>]*>/, '').replace('</svg>', '').trim();
        qrSvg = `<?xml version="1.0" encoding="UTF-8"?><svg width="${svgWidth}" height="${svgHeight}" xmlns="http://www.w3.org/2000/svg"><rect width="${svgWidth}" height="${svgHeight}" fill="white"/><g transform="translate(${margin},${margin})">${qrSvgContent}</g></svg>`;
      }
    } else {
        // Sin imagen central, pero añadir márgenes blancos
        const svgWidth = totalSize;
        const svgHeight = totalSize;
        const qrSvgContent = qrSvg.replace(/<svg[^>]*>/, '').replace('</svg>', '').trim();
        qrSvg = `<?xml version="1.0" encoding="UTF-8"?><svg width="${svgWidth}" height="${svgHeight}" xmlns="http://www.w3.org/2000/svg"><rect width="${svgWidth}" height="${svgHeight}" fill="white"/><g transform="translate(${margin},${margin})">${qrSvgContent}</g></svg>`;
    }

    return qrSvg;
  }

  // Generar QR como DataURL y convertir a buffer
  const qrDataURL = await QRCode.toDataURL(data, {
    width: qrSize,
    margin: 2,
    errorCorrectionLevel: 'H'
  });

  // Convertir DataURL a buffer (remover el prefijo data:image/png;base64,)
  const base64Data = qrDataURL.replace(/^data:image\/png;base64,/, '');
  const qrBuffer = Buffer.from(base64Data, 'base64');

  // Crear imagen base con fondo blanco
  const baseImage = sharp({
    create: {
      width: totalSize,
      height: totalSize,
      channels: 4,
      background: { r: 255, g: 255, b: 255, alpha: 1 }
    }
  }).png();

  // Preparar composiciones
  const composites = [{
    input: qrBuffer,
    left: margin,
    top: margin
  }];

  // Si hay imagen central, añadirla
  if (imagePath && fs.existsSync(imagePath)) {
    try {
      const centerX = margin + qrSize / 2 - imageSize / 2;
      const centerY = margin + qrSize / 2 - imageSize / 2;

      // Redimensionar y procesar la imagen central con bordes redondeados
      const borderRadius = 15;
      
      // Primero redimensionar la imagen
      const resizedImage = await sharp(imagePath)
        .resize(imageSize, imageSize, {
          fit: 'cover',
          position: 'center'
        })
        .toBuffer();

      // Crear máscara redondeada para aplicar bordes redondeados
      const roundedMask = Buffer.from(
        `<svg width="${imageSize}" height="${imageSize}" xmlns="http://www.w3.org/2000/svg">
          <rect x="0" y="0" width="${imageSize}" height="${imageSize}" rx="${borderRadius}" ry="${borderRadius}" fill="white"/>
        </svg>`
      );

      // Aplicar la máscara redondeada a la imagen
      const centerImageBuffer = await sharp(resizedImage)
        .composite([{
          input: roundedMask,
          blend: 'dest-in'
        }])
        .png()
        .toBuffer();

      // Crear un fondo blanco redondeado para la imagen central
      const whiteBackgroundBuffer = await sharp({
        create: {
          width: imageSize + 10,
          height: imageSize + 10,
          channels: 4,
          background: { r: 255, g: 255, b: 255, alpha: 1 }
        }
      })
        .png()
        .composite([{
          input: centerImageBuffer,
          left: 5,
          top: 5
        }])
        .toBuffer();

      composites.push({
        input: whiteBackgroundBuffer,
        left: Math.round(centerX - 5),
        top: Math.round(centerY - 5)
      });
    } catch (error) {
      console.error('Error al cargar imagen central:', error);
    }
  }

  // Componer todas las imágenes
  const finalBuffer = await baseImage
    .composite(composites)
    .png()
    .toBuffer();

  // Convertir a base64
  const base64 = finalBuffer.toString('base64');
  return `data:image/png;base64,${base64}`;
}

// Generar QR
router.post('/generate', authenticate, upload.single('image'), async (req, res) => {
  try {
    const { type, data } = req.body;
    const imagePath = req.file ? req.file.path : null;

    if (!type || !data) {
      return res.status(400).json({ error: 'Tipo y datos son requeridos' });
    }

    if (!['vcard', 'url'].includes(type)) {
      return res.status(400).json({ error: 'Tipo debe ser "vcard" o "url"' });
    }

    let qrData = '';
    if (type === 'vcard') {
      // Formatear vCard
      const vcardData = JSON.parse(data);
      qrData = `BEGIN:VCARD\n`;
      qrData += `VERSION:3.0\n`;
      if (vcardData.firstName) qrData += `FN:${vcardData.firstName} ${vcardData.lastName || ''}\n`;
      if (vcardData.firstName) qrData += `N:${vcardData.lastName || ''};${vcardData.firstName};;;\n`;
      if (vcardData.organization) qrData += `ORG:${vcardData.organization}\n`;
      if (vcardData.title) qrData += `TITLE:${vcardData.title}\n`;
      if (vcardData.phone) qrData += `TEL:${vcardData.phone}\n`;
      if (vcardData.email) qrData += `EMAIL:${vcardData.email}\n`;
      if (vcardData.website) qrData += `URL:${vcardData.website}\n`;
      if (vcardData.address) qrData += `ADR:;;${vcardData.address};;;;\n`;
      qrData += `END:VCARD`;
    } else {
      qrData = data;
    }

    // Generar QR en PNG
    const pngDataURL = await generateQRWithImage(qrData, imagePath, 'png');
    
    // Generar QR en SVG
    const svgData = await generateQRWithImage(qrData, imagePath, 'svg');

    const imageUrl = imagePath ? `/uploads/${path.basename(imagePath)}` : null;

    res.json({
      png: pngDataURL,
      svg: svgData,
      imageUrl: imageUrl,
      type: type,
      data: data
    });
  } catch (error) {
    console.error('Error al generar QR:', error);
    res.status(500).json({ error: 'Error al generar QR: ' + error.message });
  }
});

// Guardar QR en base de datos
router.post('/save', authenticate, async (req, res) => {
  try {
    const { type, data, imageUrl } = req.body;

    if (!type || !data) {
      return res.status(400).json({ error: 'Tipo y datos son requeridos' });
    }

    const database = db.getDb();
    database.run(
      'INSERT INTO qr_codes (user_id, type, data, image_url) VALUES (?, ?, ?, ?)',
      [req.user.id, type, JSON.stringify(data), imageUrl || null],
      function(err) {
        if (err) {
          return res.status(500).json({ error: 'Error al guardar QR' });
        }

        res.status(201).json({
          id: this.lastID,
          message: 'QR guardado exitosamente'
        });
      }
    );
  } catch (error) {
    res.status(500).json({ error: 'Error en el servidor' });
  }
});

// Listar QR del usuario
router.get('/my-qrs', authenticate, (req, res) => {
  const database = db.getDb();
  
  database.all(
    'SELECT * FROM qr_codes WHERE user_id = ? ORDER BY created_at DESC',
    [req.user.id],
    (err, qrs) => {
      if (err) {
        return res.status(500).json({ error: 'Error al obtener QR' });
      }
      
      const formattedQrs = qrs.map(qr => ({
        ...qr,
        data: JSON.parse(qr.data)
      }));
      
      res.json(formattedQrs);
    }
  );
});

// Regenerar QR guardado
router.post('/regenerate/:id', authenticate, async (req, res) => {
  try {
    const { id } = req.params;
    const database = db.getDb();

    database.get(
      'SELECT * FROM qr_codes WHERE id = ? AND user_id = ?',
      [id, req.user.id],
      async (err, qr) => {
        if (err) {
          return res.status(500).json({ error: 'Error al obtener QR' });
        }

        if (!qr) {
          return res.status(404).json({ error: 'QR no encontrado' });
        }

        const qrData = JSON.parse(qr.data);
        let dataString = '';

        if (qr.type === 'vcard') {
          dataString = `BEGIN:VCARD\nVERSION:3.0\n`;
          if (qrData.firstName) dataString += `FN:${qrData.firstName} ${qrData.lastName || ''}\n`;
          if (qrData.firstName) dataString += `N:${qrData.lastName || ''};${qrData.firstName};;;\n`;
          if (qrData.organization) dataString += `ORG:${qrData.organization}\n`;
          if (qrData.title) dataString += `TITLE:${qrData.title}\n`;
          if (qrData.phone) dataString += `TEL:${qrData.phone}\n`;
          if (qrData.email) dataString += `EMAIL:${qrData.email}\n`;
          if (qrData.website) dataString += `URL:${qrData.website}\n`;
          if (qrData.address) dataString += `ADR:;;${qrData.address};;;;\n`;
          dataString += `END:VCARD`;
        } else {
          dataString = qrData;
        }

        const imagePath = qr.image_url ? path.join(__dirname, '../', qr.image_url) : null;
        const pngDataURL = await generateQRWithImage(dataString, imagePath, 'png');
        const svgData = await generateQRWithImage(dataString, imagePath, 'svg');

        res.json({
          png: pngDataURL,
          svg: svgData,
          imageUrl: qr.image_url,
          type: qr.type,
          data: qrData
        });
      }
    );
  } catch (error) {
    res.status(500).json({ error: 'Error en el servidor' });
  }
});

module.exports = router;

