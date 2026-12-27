export const legalIdentity = {
    brand: 'Multiservicios Varo',
    email: 'info@multiserviciosvaro.com',
    phone: '+34 616 424 271',
    name: process.env.VARO_LEGAL_NAME?.trim(),
    nif: process.env.VARO_LEGAL_NIF?.trim(),
    address: process.env.VARO_LEGAL_ADDRESS?.trim(),
    registry: process.env.VARO_LEGAL_REGISTRY?.trim(),
};

export const hasLegalIdentity = Boolean(legalIdentity.name && legalIdentity.nif && legalIdentity.address);
