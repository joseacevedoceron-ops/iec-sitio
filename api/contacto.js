// IEC — Backend del formulario de contacto
// Función serverless para Vercel. Requiere la variable de entorno RESEND_API_KEY.
// Los datos del prospecto viajan directo de su navegador a esta función y de aquí
// a Resend (dominio propio verificado): sin procesadores de formularios de terceros.

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ ok: false, error: 'Method not allowed' });
  }

  const { nombre, correo, empresa, pais, tamano, mensaje, idioma, empresa_web, tipo, como, ref } = req.body || {};

  // Denuncia activa: prioridad máxima
  if (tipo === 'urgente') {
    const { telefono, cuando } = req.body || {};
    if (empresa_web) return res.status(200).json({ ok: true });
    if (!nombre || !empresa || !correo || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(correo)) {
      return res.status(400).json({ ok: false, error: 'Campos inválidos' });
    }
    const lim = (s) => String(s || '').slice(0, 3000);
    try {
      const r = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: { 'Authorization': 'Bearer ' + process.env.RESEND_API_KEY, 'Content-Type': 'application/json' },
        body: JSON.stringify({
          from: 'IEC Sitio <contact@iecadvisory.com>',
          to: ['contact@iecadvisory.com'],
          reply_to: lim(correo),
          subject: 'URGENTE · Denuncia activa · ' + lim(empresa) + ' (' + (idioma === 'en' ? 'EN' : 'ES') + ')',
          text: ['DENUNCIA ACTIVA: responder el mismo día hábil', '',
                 'Nombre: ' + lim(nombre), 'Empresa: ' + lim(empresa), 'Correo: ' + lim(correo),
                 'Teléfono: ' + lim(telefono), 'Ubicación: ' + lim(pais), 'Recibida: ' + lim(cuando), '',
                 'Situación:', lim(mensaje) || '—', '', 'Enviado desde iecadvisory.com/urgente'].join('\n')
        })
      });
      if (!r.ok) throw new Error('Resend ' + r.status);
      return res.status(200).json({ ok: true });
    } catch (err) {
      return res.status(502).json({ ok: false, error: 'No se pudo enviar' });
    }
  }

  // Assessment de madurez: resultado + datos de contacto (prospecto tibio)
  if (tipo === 'assessment') {
    if (empresa_web) return res.status(200).json({ ok: true });
    if (!nombre || !empresa || !correo || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(correo)) {
      return res.status(400).json({ ok: false, error: 'Campos inválidos' });
    }
    const { puntaje, nivel, dimensiones, respuestas } = req.body || {};
    const lim = (s, n = 300) => String(s || '').slice(0, n);
    const lista = (a) => (Array.isArray(a) ? a.slice(0, 20).map((x) => lim(x, 400)) : []);
    try {
      const r = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: { 'Authorization': 'Bearer ' + process.env.RESEND_API_KEY, 'Content-Type': 'application/json' },
        body: JSON.stringify({
          from: 'IEC Sitio <contact@iecadvisory.com>',
          to: ['contact@iecadvisory.com'],
          reply_to: lim(correo, 200),
          subject: 'Assessment · ' + lim(empresa, 120) + ' · ' + lim(puntaje, 5) + '% ' + lim(nivel, 40) + ' (' + (idioma === 'en' ? 'EN' : 'ES') + ')',
          text: ['ASSESSMENT DE MADUREZ: pidió revisar su resultado', '',
                 'Nombre: ' + lim(nombre), 'Empresa: ' + lim(empresa), 'Correo: ' + lim(correo, 200),
                 'Ubicación: ' + lim(pais), 'Tamaño: ' + lim(tamano), 'Referencia: ' + (lim(ref, 80) || 'sin referencia'), '',
                 'Resultado: ' + lim(puntaje, 5) + '% · ' + lim(nivel, 40), '',
                 'Por dimensión:', ...lista(dimensiones), '',
                 'Respuestas:', ...lista(respuestas), '',
                 'Siguiente paso: escribirle en un día hábil para agendar la revisión de 30 minutos.',
                 '', 'Enviado desde iecadvisory.com/assessment'].join('\n')
        })
      });
      if (!r.ok) throw new Error('Resend ' + r.status);
      return res.status(200).json({ ok: true });
    } catch (err) {
      return res.status(502).json({ ok: false, error: 'No se pudo enviar' });
    }
  }

  // Suscripción al Radar normativo: solo correo + idioma
  if (tipo === 'radar') {
    if (empresa_web) return res.status(200).json({ ok: true });
    if (!correo || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(correo)) {
      return res.status(400).json({ ok: false, error: 'Correo inválido' });
    }
    try {
      const r = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: { 'Authorization': 'Bearer ' + process.env.RESEND_API_KEY, 'Content-Type': 'application/json' },
        body: JSON.stringify({
          from: 'IEC Sitio <contact@iecadvisory.com>',
          to: ['contact@iecadvisory.com'],
          reply_to: String(correo).slice(0, 200),
          subject: 'Radar normativo · nueva suscripción (' + (idioma === 'en' ? 'EN' : 'ES') + ')',
          text: 'Nueva suscripción al Radar normativo:\n\nCorreo: ' + String(correo).slice(0, 200) + '\nIdioma: ' + (idioma === 'en' ? 'EN' : 'ES') + '\n\nEnviado desde iecadvisory.com'
        })
      });
      if (!r.ok) throw new Error('Resend ' + r.status);
      return res.status(200).json({ ok: true });
    } catch (err) {
      return res.status(502).json({ ok: false, error: 'No se pudo suscribir' });
    }
  }

  // Honeypot: los bots llenan el campo oculto; los humanos no.
  if (empresa_web) return res.status(200).json({ ok: true });

  // Validación mínima
  if (!nombre || !correo || !empresa || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(correo)) {
    return res.status(400).json({ ok: false, error: 'Campos inválidos' });
  }

  const limpio = (s) => String(s || '').slice(0, 2000);
  const es = idioma !== 'en';
  const asunto = (es ? 'Solicitud de diagnóstico, ' : 'Diagnostic request, ') + limpio(empresa);
  const cuerpo = [
    (es ? 'Nombre: ' : 'Name: ') + limpio(nombre),
    (es ? 'Correo: ' : 'Email: ') + limpio(correo),
    (es ? 'Empresa: ' : 'Company: ') + limpio(empresa),
    (es ? 'Ubicación: ' : 'Location: ') + limpio(pais),
    (es ? 'Tamaño: ' : 'Size: ') + limpio(tamano),
    (es ? 'Cómo nos conoció: ' : 'How they heard of us: ') + (limpio(como).slice(0, 120) || '—'),
    (es ? 'Referencia: ' : 'Referral: ') + (limpio(ref).slice(0, 80) || '—'),
    '',
    (es ? 'Situación:' : 'Matter:'),
    limpio(mensaje) || '—',
    '',
    'Enviado desde iecadvisory.com (' + (es ? 'ES' : 'EN') + ')'
  ].join('\n');

  try {
    const r = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        'Authorization': 'Bearer ' + process.env.RESEND_API_KEY,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        from: 'IEC Sitio <contact@iecadvisory.com>',
        to: ['contact@iecadvisory.com'],
        reply_to: limpio(correo),
        subject: asunto,
        text: cuerpo
      })
    });
    if (!r.ok) throw new Error('Resend ' + r.status);
    return res.status(200).json({ ok: true });
  } catch (err) {
    return res.status(502).json({ ok: false, error: 'No se pudo enviar' });
  }
}
