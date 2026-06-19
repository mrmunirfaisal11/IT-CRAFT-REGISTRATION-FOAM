// const SUPABASE_URL = "";
// const SUPABASE_ANON_KEY = "sb_publishable_mK10Q3_j4Gc5Hf_1zZG3BQ_uhBPWAZz";

// const Supabae = Supabae.createCleint(SUPABASE_URL, SUPABASE_ANON_KEY);

// const foam = document.getElementById('registrationfoam');

// foam.addEventListener('submit', async (e) => {
// e.preventDefault();

// const full_Namr =document.getElementById (fullname).value;
// const email =document.getElementById (email).value;
// const phoneNumber =document.getElementById (phonenumber).value;
// const Education =document.getElementById (education).value;
// const Course =document.getElementById (phonenumber).value;

    
// })


// Supabase Connection Initialization
const SUPABASE_URL = "https://nnaxtoscznexnaovkiax.supabase.co";
const SUPABASE_ANON_KEY = "sb_publishable_mK10Q3_j4Gc5Hf_1zZG3BQ_uhBPWAZz";

const supabaseClient = supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

const form = document.getElementById('registrationfoam');

form.addEventListener('submit', async (e) => {
    e.preventDefault(); // Default submit/navigation ko rokna

    // Button ko loading state mein laane k liye
    const submitBtn = form.querySelector('button[type="submit"]');
    const originalBtnText = submitBtn.innerText;
    submitBtn.innerText = "Processing... Please wait...";
    submitBtn.disabled = true;

    // Form se saara data nikalna
    const campus = document.getElementById('campus').value;
    const course = document.getElementById('course').value;
    const fullname = document.getElementById('fullname').value;
    const email = document.getElementById('email').value;
    const phonenumber = document.getElementById('phonenumber').value;
    const education = document.getElementById('education').value;
    const experience = form.querySelector('select:has(option[value="beginner"])').value; // experience select
    const fileInput = document.getElementById('avatar');
    const file = fileInput.files[0];

    try {
        if (!file) throw new Error("Please upload a passport size picture.");

        // --- PART 1: Image ko Supabase Storage mein upload karna ---
        const fileExt = file.name.split('.').pop();
        const fileName = `${Date.now()}_${Math.random().toString(36).substring(7)}.${fileExt}`;
        const filePath = `${fileName}`;
// avatars/
        let { error: uploadError } = await supabaseClient.storage
            .from('student-images')
            .upload(filePath, file);

        if (uploadError) throw uploadError;

        // Uploaded image ka public URL hasil karna
        const { data: publicUrlData } = supabaseClient.storage
            .from('student-images')
            .getPublicUrl(filePath);
        
        const imageUrl = publicUrlData.publicUrl;

        // --- PART 2: Saara data Database mein save karna ---
        const { data, error: insertError } = await supabaseClient
            .from('academy_registrations')
            .insert([
                {
                    campus,
                    course,
                    fullname,
                    email,
                    phonenumber,
                    education,
                    experience,
                    image_url: imageUrl
                }
            ]).select();

        if (insertError) throw insertError;

        // --- PART 3: Agle page par data bhejna ID card k liye ---
        // Browser ki LocalStorage mein save kar rahay hain taakay download-id.html isay read kar sakay
        localStorage.setItem('registeredStudent', JSON.stringify({
            fullname,
            course: document.getElementById('course').options[document.getElementById('course').selectedIndex].text,
            education,
            imageUrl
        }));

        // Har cheez successful hone par agle page par redirect karna
        window.location.href = "./download-id.html";

    } catch (error) {
        console.error("Error:", error);
        alert("Masla araha han: " + error.message);
        submitBtn.innerText = originalBtnText;
        submitBtn.disabled = false;
    }
});