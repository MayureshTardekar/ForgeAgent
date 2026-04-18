const apiKey = "AIzaSyA305BS9v205RgqId4IoyGBoDuvM5bnHd0";
const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models?key=${apiKey}`);
const data = await res.json();
console.log(data);
