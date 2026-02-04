const CryptoJS = require("crypto-js");

const SECRET_KEY = "chat-app-secret-key"; // must stay SAME always

exports.encrypt = (text) => {
  return CryptoJS.AES.encrypt(String(text), SECRET_KEY).toString();
};

exports.decrypt = (cipherText) => {
  const bytes = CryptoJS.AES.decrypt(cipherText, SECRET_KEY);
  return bytes.toString(CryptoJS.enc.Utf8);
};