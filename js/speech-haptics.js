export function speakText(text,lang='en-KE'){const announcer=document.getElementById('sr-announcer');if(announcer){announcer.textContent='';setTimeout(()=>{announcer.textContent=text},30)}if(!('speechSynthesis' in window))return;window.speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(text);u.lang=lang;u.rate=.88;u.pitch=1;window.speechSynthesis.speak(u)}
export function stopSpeech(){if('speechSynthesis' in window)window.speechSynthesis.cancel()}
export function vibrate(pattern){if('vibrate' in navigator)navigator.vibrate(pattern)}
