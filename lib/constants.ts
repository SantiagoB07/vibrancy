// Información de contacto centralizada
export const CONTACT = {
    WHATSAPP_NUMBER: "573160489911",
    EMAIL: "vibrancyaccesorios@gmail.com",
    PHONE: "+57 316 048 9911",
};

export const SOCIAL_LINKS = {
    INSTAGRAM: "https://instagram.com/vibrancyaccesorios",
    WHATSAPP: `https://wa.me/${CONTACT.WHATSAPP_NUMBER}`,
};

// Información de la marca
export const BRAND = {
    NAME: "Vibrancy Accesorios",
    TAGLINE: "Arte hecho con amor",
};

// Datos de pago por transferencia
export const PAYMENT_CONFIG = {
    NEQUI: "3125942901",
    DAVIPLATA: "3125942901",
    TITULAR: "Santiago Botero",
    WHATSAPP: "573160489911", // Para enviar comprobante
};

/** A WhatsApp chat with Vibrancy, optionally with the first message already written. */
export const enlaceWhatsApp = (texto?: string) =>
    `https://wa.me/${CONTACT.WHATSAPP_NUMBER}${texto ? `?text=${encodeURIComponent(texto)}` : ""}`;
