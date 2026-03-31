const SUPABASE_URL = "https://uaaohtpfmgkdgnkzvgzb.supabase.co";
const SUPABASE_ANON_KEY = "sb_publishable_DrflzkNWV5E2DYduVmI2sw_SeT2CIt9";

const supabaseClient = window.supabase.createClient(
  SUPABASE_URL,
  SUPABASE_ANON_KEY
);

const form = document.getElementById("applyForm");
const statusText = document.getElementById("status");

form.addEventListener("submit", async (e) => {
  e.preventDefault();
  statusText.textContent = "Submitting application…";

  try {
    const name = form.name.value.trim();
    const phone = form.phone.value.trim();
    const email = form.email.value.trim();
    const role = form.role.value;
    const about = form.about.value.trim();

 const resumeFile = form.resume.files[0];
let resumeUrl = null;

if (resumeFile) {
  // ❗ DO NOT prefix with 'resumes/'
  const filePath = `${Date.now()}_${resumeFile.name}`;

  const { error: uploadError } = await supabaseClient.storage
    .from("resumes") // MUST match bucket name exactly
    .upload(filePath, resumeFile);

  if (uploadError) {
    console.error("Resume upload error:", uploadError);
    statusText.textContent = "Resume upload failed.";
    return;
  }

  // ✅ THIS IS WHERE YOUR LINE GOES
  resumeUrl =
    `${SUPABASE_URL}/storage/v1/object/public/resumes/${filePath}`;
}

    const { error } = await supabaseClient
      .from("applications")
      .insert({
        name,
        phone,
        email,
        role,
        about,
        resume_url: resumeUrl
      });

    if (error) throw error;

    statusText.textContent = "Application submitted successfully ☕";
    form.reset();

  } catch (err) {
    console.error(err);
    statusText.textContent =
      "Failed to submit application. Please try again.";
  }
});
