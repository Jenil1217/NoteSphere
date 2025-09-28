// This file should only be used in client-side components.

const getPasswordKey = (password: string, salt: Uint8Array): Promise<CryptoKey> => {
  const enc = new TextEncoder();
  return window.crypto.subtle.importKey('raw', enc.encode(password), { name: 'PBKDF2' }, false, [
    'deriveKey',
  ]);
};

const deriveEncryptionKey = (passwordKey: CryptoKey, salt: Uint8Array): Promise<CryptoKey> => {
  return window.crypto.subtle.deriveKey(
    {
      name: 'PBKDF2',
      salt: salt,
      iterations: 100000,
      hash: 'SHA-256',
    },
    passwordKey,
    { name: 'AES-GCM', length: 256 },
    true,
    ['encrypt', 'decrypt']
  );
};

export const encrypt = async (
  text: string,
  password: string
): Promise<{ encrypted: string; iv: string; salt: string }> => {
  const salt = window.crypto.getRandomValues(new Uint8Array(16));
  const iv = window.crypto.getRandomValues(new Uint8Array(12));
  const passwordKey = await getPasswordKey(password, salt);
  const encryptionKey = await deriveEncryptionKey(passwordKey, salt);
  const enc = new TextEncoder();

  const encryptedBuffer = await window.crypto.subtle.encrypt(
    { name: 'AES-GCM', iv: iv },
    encryptionKey,
    enc.encode(text)
  );
  
  const encrypted = btoa(String.fromCharCode(...new Uint8Array(encryptedBuffer)));
  const ivString = btoa(String.fromCharCode(...iv));
  const saltString = btoa(String.fromCharCode(...salt));

  return { encrypted, iv: ivString, salt: saltString };
};

export const decrypt = async (
  encryptedText: string,
  password: string,
  ivStr: string,
  saltStr: string
): Promise<string> => {
    const salt = new Uint8Array(atob(saltStr).split('').map(c => c.charCodeAt(0)));
    const iv = new Uint8Array(atob(ivStr).split('').map(c => c.charCodeAt(0)));
    const encryptedData = new Uint8Array(atob(encryptedText).split('').map(c => c.charCodeAt(0)));
    
    const passwordKey = await getPasswordKey(password, salt);
    const decryptionKey = await deriveEncryptionKey(passwordKey, salt);

    const decryptedBuffer = await window.crypto.subtle.decrypt(
        { name: 'AES-GCM', iv: iv },
        decryptionKey,
        encryptedData
    );

    const dec = new TextDecoder();
    return dec.decode(decryptedBuffer);
};
