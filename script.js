const params = new URLSearchParams(window.location.search);
const userId = params.get("id");
const content = document.getElementById("content");

// عرض loading message
content.innerHTML = "<p>جارٍ التحميل...</p>";

if (!userId) {
  content.innerHTML = "<p class='warning'>QR غير صالح</p>";
} else {
  db.collection("users").doc(userId).get()
    .then(doc => {
      if (doc.exists) {
        showData(doc.data());
      } else {
        showForm(""); // لأول مرة
      }
    })
    .catch(err => {
      console.error(err);
      content.innerHTML = "<p class='warning'>حدث خطأ في الاتصال بـ Firebase</p>";
    });
}

// =================== عرض البيانات ===================
function showData(d) {
  content.innerHTML = `
    <h2>📋 البيانات المسجلة</h2>
    <div class="info-box">
      <p><strong>الاسم:</strong> ${d.name}</p>
      <p><strong>العمر:</strong> ${d.age}</p>
      <p><strong>رقم التواصل:</strong> ${d.phone}</p>
      <p><strong>ملاحظات:</strong><br>${d.notes || "لا يوجد"}</p>
    </div>

    <div style="text-align:center; margin-top:20px;">
      <input id="editPin" type="password" placeholder="ادخل الكود السري للتعديل" 
        style="
          padding:10px 15px;
          border-radius:8px;
          border:1px solid #4800d8;
          margin-bottom:10px;
          width:250px;
          text-align:center;
        ">
      <button id="editBtn" style="
        padding:10px 20px;
        border:none;
        border-radius:10px;
        background:#fdcf60;
        color:#4800d8;
        font-weight:bold;
        cursor:pointer;
        transition:0.3s;
      ">تعديل البيانات</button>
    </div>
  `;

  document.getElementById("editBtn").addEventListener("click", () => {
    const secretPin = document.getElementById("editPin").value.trim();
    if (secretPin) {
      if (secretPin === d.userPin) {
        showForm(secretPin, d);
      } else {
        showError("الكود السري غير صحيح ❌");
      }
    } else {
      showError("من فضلك ادخلي الكود السري للتعديل ❌");
    }
  });
}

// =================== عرض الفورم ===================
function showForm(userPin, savedData = {}) {
  content.innerHTML = `
    <h2>📝 البيانات الشخصية</h2>

    <label>الاسم</label>
    <input id="name" placeholder="اكتب الاسم" value="${savedData.name || ''}">

    <label>العمر</label>
    <input id="age" type="number" placeholder="العمر" value="${savedData.age || ''}">

    <label>رقم تواصل</label>
    <input id="phone" type="tel" placeholder="رقم الهاتف" value="${savedData.phone || ''}">


    <label>ملاحظات (حساسية – مرض – أي شيء)</label>
    <textarea id="notes" placeholder="اكتب كل اللي تحب تضيفه...">${savedData.notes || ''}</textarea>

    <label>اختيار كود سري لتعديل لاحق</label>
    <input id="userPin" placeholder="اختاري كود سري" type="password" value="${userPin || savedData.userPin || ''}">

    <button id="saveBtn">حفظ البيانات</button>
  `;

  // ⚡ EventListener بعد إنشاء الفورم
  document.getElementById("saveBtn").addEventListener("click", saveData);
}

// =================== حفظ البيانات ===================
function saveData() {
  const nameVal = document.getElementById("name").value.trim();
  const ageVal = document.getElementById("age").value.trim();
  const phoneVal = document.getElementById("phone").value.trim();
  const notesVal = document.getElementById("notes").value.trim();
  const userPinVal = document.getElementById("userPin").value.trim();

  let error = "";
  if (!nameVal) error = "من فضلك اكتب الاسم";
  else if (!ageVal) error = "من فضلك اكتب العمر";
  else if (!phoneVal) error = "من فضلك اكتب رقم التواصل";
  else if (!userPinVal) error = "من فضلك اختاري كود سري";

  if (error) {
    showError(error);
    return;
  }

  const data = { name: nameVal, age: ageVal, phone: phoneVal, notes: notesVal, userPin: userPinVal };

  db.collection("users").doc(userId).set(data)
    .then(() => showData(data))
    .catch(err => {
      showError("حدث خطأ في الحفظ");
      console.error(err);
    });
}

// =================== عرض رسالة الخطأ ===================
function showError(msg) {
  const old = document.getElementById("errorMsg");
  if (old) old.remove();

  const div = document.createElement("div");
  div.id = "errorMsg";
  div.innerText = msg;

  div.style.background = "#b81342";
  div.style.color = "white";
  div.style.padding = "10px";
  div.style.marginTop = "15px";
  div.style.borderRadius = "8px";
  div.style.textAlign = "center";
  div.style.animation = "shake 0.3s";

  // أضف الرسالة بعد h2
  const h2 = content.querySelector("h2");
  if (h2) h2.parentNode.insertBefore(div, h2.nextSibling);
  else content.appendChild(div);
}
