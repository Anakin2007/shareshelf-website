// Firebase init (compat)
firebase.initializeApp({apiKey: "AIzaSyDlRSY_z3xQ4x1q1WP8VcRUR6CMKiN9fJ8", authDomain: "share-shelf-a99ae.firebaseapp.com", projectId: "share-shelf-a99ae", storageBucket: "share-shelf-a99ae.firebasestorage.app", messagingSenderId: "626250161739", appId: "1:626250161739:web:2f4b8871b56e9ccba677ce", measurementId: "G-892VBTD87Z"});
var db = firebase.firestore();
var storage = firebase.storage();

// Populate "what you can donate"
const whatYouCanDonate = ['Clothes','Books & Stationery','Utensils & Household Items','Toys','Footwear','Blankets','Hygiene Kits','Torches & Batteries'];
const wdiv = document.getElementById('what-you-can-donate');
whatYouCanDonate.forEach(function(it){
  var el = document.createElement('div');
  el.className = 'help-card';
  el.innerHTML = '<strong style="color:#2E4530">' + it + '</strong><div class="small" style="margin-top:6px">Please donate clean, usable items — they will be distributed to families in need.</div>';
  wdiv.appendChild(el);
});

// Navigation show/hide
function show(id){['home','donate','volunteer','registered','contact'].forEach(function(s){var el=document.getElementById(s); if(!el) return; if(s===id) el.classList.remove('hidden'); else el.classList.add('hidden');});}

// Wizard controls
var stepIndex = 0;
var steps = Array.prototype.slice.call(document.querySelectorAll('.wizard .step'));
function goToStep(i){ steps.forEach(function(s){s.classList.remove('active')}); steps[i].classList.add('active'); stepIndex = i; if(i===4) populateSummary(); }
Array.prototype.slice.call(document.querySelectorAll('.next')).forEach(function(b){ b.addEventListener('click', function(){ if(stepIndex<steps.length-1) goToStep(stepIndex+1); }); });
Array.prototype.slice.call(document.querySelectorAll('.prev')).forEach(function(b){ b.addEventListener('click', function(){ if(stepIndex>0) goToStep(stepIndex-1); }); });
goToStep(0);

// Pickup visibility
var pickupEl = document.getElementById('d_pickup');
var addressLabel = document.getElementById('addressLabel');
var dropNote = document.getElementById('drop_note');
pickupEl.addEventListener('change', function(){ if(pickupEl.value==='yes'){ addressLabel.style.display='block'; dropNote.style.display='none'; }else{ addressLabel.style.display='none'; dropNote.style.display='block'; } });

// Summary populate
function populateSummary(){
  var summary = document.getElementById('confirmSummary');
  var data = {
    name: document.getElementById('d_name').value,
    contact: document.getElementById('d_contact').value,
    item: document.getElementById('d_item').value,
    quantity: document.getElementById('d_quantity').value,
    category: document.getElementById('d_category').value,
    condition: document.getElementById('d_condition').value,
    pickup: document.getElementById('d_pickup').value,
    address: document.getElementById('d_address').value
  };
  summary.innerHTML = '<div><strong>Name:</strong> ' + escapeHtml(data.name) + '</div>' +
    '<div><strong>Contact:</strong> ' + escapeHtml(data.contact) + '</div>' +
    '<div><strong>Item:</strong> ' + escapeHtml(data.item) + ' (x' + escapeHtml(data.quantity) + ')</div>' +
    '<div><strong>Category:</strong> ' + escapeHtml(data.category) + '</div>' +
    '<div><strong>Condition:</strong> ' + escapeHtml(data.condition) + '</div>' +
    '<div><strong>Pickup:</strong> ' + escapeHtml(data.pickup) + '</div>' +
    '<div><strong>Address:</strong> ' + escapeHtml(data.address || '--') + '</div>';
}

// Submit donation (one record per item — Option B)
document.getElementById('donationWizard').addEventListener('submit', function(e){
  e.preventDefault();
  var data = {
    timestamp: firebase.firestore.FieldValue.serverTimestamp(),
    name: document.getElementById('d_name').value.trim(),
    contact: document.getElementById('d_contact').value.trim(),
    item: document.getElementById('d_item').value.trim(),
    quantity: Number(document.getElementById('d_quantity').value) || 1,
    category: document.getElementById('d_category').value,
    condition: document.getElementById('d_condition').value,
    pickup: document.getElementById('d_pickup').value,
    address: document.getElementById('d_address').value.trim()
  };
  db.collection('donations').add(data).then(function(){
    showPopup('donation');
    document.getElementById('donationWizard').reset();
    goToStep(0);
    loadLists();
  }).catch(function(err){ console.error('Failed to save donation', err); alert('Failed to save donation — please try again.'); });
});

// Volunteer registration (with ID upload to Storage)
document.getElementById('volForm').addEventListener('submit', function(e){
  e.preventDefault();
  var name = document.getElementById('v_name').value.trim();
  var contact = document.getElementById('v_contact').value.trim();
  var age = Number(document.getElementById('v_age').value) || null;
  var city = document.getElementById('v_city').value.trim();
  var role = document.getElementById('v_role').value;
  var file = document.getElementById('v_file').files[0];
  var record = { name: name, contact: contact, age: age, city: city, role: role, created: firebase.firestore.FieldValue.serverTimestamp() };
  if(file){
    var path = 'volunteers/' + Date.now() + '_' + file.name;
    var ref = storage.ref().child(path);
    var uploadTask = ref.put(file);
    uploadTask.on('state_changed', null, function(error){ console.error('Upload failed', error); alert('ID upload failed'); }, function(){ ref.getDownloadURL().then(function(url){ record.idFileURL = url; record.idFileName = file.name; db.collection('volunteers').add(record).then(function(){ alert('Thank you! Our team will contact you soon.'); document.getElementById('volForm').reset(); loadLists(); }).catch(function(err){ console.error(err); alert('Failed to register volunteer'); }); }); });
  } else {
    db.collection('volunteers').add(record).then(function(){ alert('Thank you! Our team will contact you soon.'); document.getElementById('volForm').reset(); loadLists(); }).catch(function(err){ console.error(err); alert('Failed to register volunteer'); });
  }
});

// Load lists
function loadLists(){
  var dcont = document.getElementById('donationCards');
  var vcont = document.getElementById('volunteerCards');
  dcont.innerHTML = ''; vcont.innerHTML = '';
  db.collection('donations').orderBy('timestamp','desc').limit(80).get().then(function(ds){ ds.forEach(function(doc){ var d = doc.data(); dcont.innerHTML += donationCard(d); }); }).catch(function(err){ console.error('Load donations failed', err); });
  db.collection('volunteers').orderBy('created','desc').limit(80).get().then(function(vs){ vs.forEach(function(doc){ var v = doc.data(); vcont.innerHTML += volunteerCard(v); }); }).catch(function(err){ console.error('Load volunteers failed', err); });
}

// card templates
function donationCard(d){
  return '<div class="card-item"><strong>👤 ' + escapeHtml(d.name) + '</strong><div>📦 ' + escapeHtml(d.item) + ' — x' + escapeHtml(d.quantity) + '</div><div>📂 ' + escapeHtml(d.category) + ' / ' + escapeHtml(d.condition) + '</div><div>🚚 ' + escapeHtml(d.pickup) + '</div><div>🏠 ' + escapeHtml(d.address || '--') + '</div></div>';
}
function volunteerCard(v){
  return '<div class="card-item"><strong>🤝 ' + escapeHtml(v.name) + '</strong><div>📞 ' + escapeHtml(v.contact) + '</div><div>📍 ' + escapeHtml(v.city) + '</div><div>🏷 ' + escapeHtml(v.role) + '</div>' + (v.idFileURL ? '<div><a href="' + v.idFileURL + '" target="_blank">View ID</a></div>' : '') + '</div>';
}

// simple HTML escape
function escapeHtml(s){ return String(s||'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;'); }

// popup + confetti
var popup = document.getElementById('popup');
var confettiNode = document.getElementById('confetti');
function showPopup(type){ popup.classList.add('show'); launchConfetti(); setTimeout(function(){ popup.classList.remove('show'); clearConfetti(); },4200); }
var confettiTimer;
function launchConfetti(){ clearConfetti(); for(var i=0;i<40;i++){ var el=document.createElement('i'); el.style.left=Math.random()*100+'%'; el.style.top=-(Math.random()*10)+'vh'; el.style.width=(6+Math.random()*10)+'px'; el.style.height=(8+Math.random()*14)+'px'; el.style.background=randomGradient(); el.style.transform='rotate('+Math.random()*360+'deg)'; el.style.animationDelay=(Math.random()*500)+'ms'; confettiNode.appendChild(el); } confettiTimer=setTimeout(function(){},4500); }
function clearConfetti(){ confettiNode.innerHTML=''; clearTimeout(confettiTimer); }
function randomGradient(){ var a=['#ffd166','#ff6b6b','#f97316','#f43f5e','#10b981']; return 'linear-gradient(45deg,'+a[Math.floor(Math.random()*a.length)]+','+a[Math.floor(Math.random()*a.length)]+')'; }

// initial load
loadLists();
show('home');
