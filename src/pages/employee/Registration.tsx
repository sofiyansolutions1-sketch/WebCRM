import React, { useState } from "react";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/src/components/ui/card";
import { Button } from "@/src/components/ui/button";
import { UserPlus, UploadCloud, CheckCircle, X } from "lucide-react";
import { store } from "@/src/lib/store";
import { supabase } from "@/src/supabaseClient";

export default function Registration({
  email,
  onComplete,
}: {
  email: string;
  onComplete: () => void;
}) {
  const [employeeId] = useState(() => 'EMP' + Math.floor(Math.random() * 10000).toString().padStart(4, '0'));

  const [formData, setFormData] = useState({
    name: "",
    contactNumber: "",
    whatsappNumber: "",
    dateOfBirth: "",
    gender: "Male",
    qualification: "",
    experience: "",
    device: "Phone",
    address: "",
    landmark: "",
  });
  const [profilePic, setProfilePic] = useState<File | null>(null);
  const [resume, setResume] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);

  const handleChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement
    >,
  ) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setUploading(true);

    try {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      const uid = user?.id || "unknown";

      let profilePicPath = "";
      if (profilePic) {
        const ext = profilePic.name.split(".").pop();
        const path = `${uid}/registration/profile/${Math.random().toString(36).substring(2, 15)}.${ext}`;
        const { error } = await supabase.storage
          .from("Web Files")
          .upload(path, profilePic);
        if (!error) profilePicPath = path;
      }

      let resumePath = "";
      if (resume) {
        const ext = resume.name.split(".").pop();
        const path = `${uid}/registration/resume/${Math.random().toString(36).substring(2, 15)}.${ext}`;
        const { error } = await supabase.storage
          .from("Web Files")
          .upload(path, resume);
        if (!error) resumePath = path;
      }

      await store.updateEmployee(email, {
        ...formData,
        employeeId,
        isRegistered: true,
        profilePicture: profilePicPath,
        resume: resumePath,
      });
      onComplete();
    } catch (err) {
      console.error("Upload failed:", err);
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 p-4 font-sans text-slate-900">
      <Card className="w-full max-w-2xl bg-white shadow-xl border-0 rounded-2xl overflow-hidden relative">
        <button 
          onClick={async () => {
            await supabase.auth.signOut();
            window.location.href = '/';
          }}
          className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 bg-slate-100 hover:bg-slate-200 p-2 rounded-full transition-colors"
          title="Sign out and return to login"
        >
          <X className="w-5 h-5" />
        </button>
        <div className="p-8 pb-4 text-center">
          <div className="mx-auto w-16 h-16 bg-blue-50 text-blue-600 rounded-2xl flex items-center justify-center mb-4">
            <UserPlus className="w-8 h-8" />
          </div>
          <h2 className="text-2xl font-bold text-slate-900">
            Complete Your Profile
          </h2>
          <p className="text-sm text-slate-500 mt-2">
            Please provide your details to get your Employee ID and access the
            dashboard.
          </p>
        </div>
        <CardContent className="p-8 pt-4">
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2 md:col-span-2">
                <label className="text-xs font-bold text-slate-700 uppercase">
                  Employee ID
                </label>
                <input
                  type="text"
                  value={employeeId}
                  readOnly
                  className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-slate-100 text-slate-600 font-mono font-bold text-sm cursor-not-allowed"
                />
              </div>
              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-700 uppercase">
                  Full Name
                </label>
                <input
                  required
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500 bg-slate-50 focus:bg-white transition-all text-sm"
                  placeholder="Ahidun Nisha"
                />
              </div>
              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-700 uppercase">
                  Mobile Number
                </label>
                <input
                  required
                  type="tel"
                  name="contactNumber"
                  value={formData.contactNumber}
                  onChange={handleChange}
                  className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500 bg-slate-50 focus:bg-white transition-all text-sm"
                />
              </div>
              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-700 uppercase">
                  WhatsApp Number
                </label>
                <input
                  required
                  type="tel"
                  name="whatsappNumber"
                  value={formData.whatsappNumber}
                  onChange={handleChange}
                  className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500 bg-slate-50 focus:bg-white transition-all text-sm"
                />
              </div>
              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-700 uppercase">
                  Date of Birth
                </label>
                <input
                  required
                  type="date"
                  name="dateOfBirth"
                  value={formData.dateOfBirth}
                  onChange={handleChange}
                  className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500 bg-slate-50 focus:bg-white transition-all text-sm"
                />
              </div>
              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-700 uppercase">
                  Gender
                </label>
                <select
                  name="gender"
                  value={formData.gender}
                  onChange={handleChange}
                  className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500 bg-slate-50 focus:bg-white transition-all text-sm"
                >
                  <option value="Male">Male</option>
                  <option value="Female">Female</option>
                  <option value="Other">Other</option>
                </select>
              </div>
              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-700 uppercase">
                  Qualification
                </label>
                <input
                  required
                  type="text"
                  name="qualification"
                  value={formData.qualification}
                  onChange={handleChange}
                  className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500 bg-slate-50 focus:bg-white transition-all text-sm"
                />
              </div>
              <div className="space-y-2 md:col-span-2">
                <label className="text-xs font-bold text-slate-700 uppercase">
                  Work Experience
                </label>
                <input
                  required
                  type="text"
                  name="experience"
                  value={formData.experience}
                  onChange={handleChange}
                  className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500 bg-slate-50 focus:bg-white transition-all text-sm"
                  placeholder="Briefly describe your previous roles..."
                />
              </div>
              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-700 uppercase">
                  Device
                </label>
                <select
                  name="device"
                  value={formData.device}
                  onChange={handleChange}
                  className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500 bg-slate-50 focus:bg-white transition-all text-sm"
                >
                  <option value="Phone">Phone</option>
                  <option value="Laptop">Laptop</option>
                  <option value="Computer">Computer</option>
                  <option value="Tablet">Tablet</option>
                </select>
              </div>
              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-700 uppercase">
                  Landmark
                </label>
                <input
                  required
                  type="text"
                  name="landmark"
                  value={formData.landmark}
                  onChange={handleChange}
                  className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500 bg-slate-50 focus:bg-white transition-all text-sm"
                />
              </div>
              <div className="space-y-2 md:col-span-2">
                <label className="text-xs font-bold text-slate-700 uppercase">
                  Address
                </label>
                <textarea
                  required
                  name="address"
                  value={formData.address}
                  onChange={handleChange}
                  rows={2}
                  className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500 bg-slate-50 focus:bg-white transition-all text-sm"
                ></textarea>
              </div>

              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-700 uppercase">
                  Profile Picture (Upload)
                </label>
                <div className="border-2 border-dashed border-slate-200 rounded-xl p-4 text-center bg-slate-50 relative hover:bg-slate-100 transition-colors">
                  <input
                    type="file"
                    accept="image/png, image/jpeg"
                    onChange={(e) =>
                      e.target.files && setProfilePic(e.target.files[0])
                    }
                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                  />
                  {profilePic ? (
                    <div className="flex flex-col items-center">
                      <CheckCircle className="w-6 h-6 text-green-500 mb-2" />
                      <p className="text-xs font-medium text-slate-700">
                        {profilePic.name}
                      </p>
                    </div>
                  ) : (
                    <>
                      <UploadCloud className="w-6 h-6 text-slate-400 mx-auto mb-2" />
                      <p className="text-xs text-slate-500">
                        <span className="text-blue-600 font-semibold">
                          Upload a file
                        </span>{" "}
                        or drag and drop
                      </p>
                      <p className="text-[10px] text-slate-400 mt-1">
                        PNG, JPG, up to 5MB
                      </p>
                    </>
                  )}
                </div>
              </div>
              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-700 uppercase">
                  Resume (Upload)
                </label>
                <div className="border-2 border-dashed border-slate-200 rounded-xl p-4 text-center bg-slate-50 relative hover:bg-slate-100 transition-colors">
                  <input
                    type="file"
                    accept=".pdf,.doc,.docx"
                    onChange={(e) =>
                      e.target.files && setResume(e.target.files[0])
                    }
                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                  />
                  {resume ? (
                    <div className="flex flex-col items-center">
                      <CheckCircle className="w-6 h-6 text-green-500 mb-2" />
                      <p className="text-xs font-medium text-slate-700">
                        {resume.name}
                      </p>
                    </div>
                  ) : (
                    <>
                      <UploadCloud className="w-6 h-6 text-slate-400 mx-auto mb-2" />
                      <p className="text-xs text-slate-500">
                        <span className="text-blue-600 font-semibold">
                          Upload a file
                        </span>{" "}
                        or drag and drop
                      </p>
                      <p className="text-[10px] text-slate-400 mt-1">
                        PDF, DOC, DOCX up to 10MB
                      </p>
                    </>
                  )}
                </div>
              </div>
            </div>

            <Button
              type="submit"
              disabled={uploading}
              className="w-full bg-slate-900 hover:bg-slate-800 text-white font-bold h-12 rounded-xl text-base"
            >
              {uploading ? "Uploading & Registering..." : "Submit Registration"}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
