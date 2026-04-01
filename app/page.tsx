"use client";

import { useState } from "react";
import { toast } from "sonner";
import { createClient as createBrowserClient } from "@/utils/supabase/client";

export default function Home() {
  const [civilStatus, setCivilStatus] = useState("");
  const [otherCivil, setOtherCivil] = useState("");
  const [files, setFiles] = useState<Record<string, File | null>>({
    approved_letter: null,
    nbi_clearance: null,
    police_clearance: null,
    barangay_clearance: null,
    asas_certificate: null,
    certificate_of_employment: null,
    company_id: null,
  });

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const formData = new FormData(form as HTMLFormElement);

    // convert FormData to plain object, but skip file inputs
    // and map form field names to DB column names
    const fieldMap: Record<string, string> = {
      college: "college_school_name",
      college_grad: "college_date_graduated",
      highschool: "highschool_school_name",
      highschool_grad: "highschool_date_graduated",
      elementary: "elementary_school_name",
      elementary_grad: "elementary_date_graduated",
      company_name: "employment_company_name",
      company_address: "employment_company_address",
      company_position: "employment_position",
      reason_for_leaving: "employment_reason_for_leaving",
      father_occupation: "father_occupation_status",
      father_dob: "father_birth_date",
      mother_occupation: "mother_occupation_status",
      mother_dob: "mother_birth_date",
      emergency_contact: "emergency_contact_number",
      college_course: "college_course",
      highschool_course: "highschool_course",
      elementary_course: "elementary_course",
      midlename: "middlename",
      dob: "date_of_birth",
    };

    const data: Record<string, any> = {};
    formData.forEach((value, key) => {
      // skip files (they are uploaded separately)
      if (value instanceof File) return;
      // convert empty strings to null for DB
      const v = value === "" ? null : value;
      const mappedKey = fieldMap[key] || key;
      data[mappedKey] = v;
    });

    // include civil_status_other if present
    if (civilStatus) data.civil_status = civilStatus;
    if (otherCivil) data.civil_status_other = otherCivil;

    // upload files to the 'documents' bucket and record their paths
    const supabase = createBrowserClient();
    const documentPaths: Record<string, string> = {};
    for (const key of Object.keys(files)) {
      const file = files[key];
      if (file) {
        const filename = `${Date.now()}_${file.name}`;
        const { error: uploadError } = await supabase.storage.from("documents").upload(filename, file as File, { upsert: false });
        if (uploadError) {
          toast.error(`Upload failed for ${key}`);
          return;
        }
        // store path relative to bucket
        documentPaths[key] = `documents/${filename}`;
      }
    }
    data.document_paths = documentPaths;

    try {
      const res = await fetch("/api/applications", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });

      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        toast.error(err?.error || "Failed to submit form");
        return;
      }

      toast.success("Form submitted successfully");
      form.reset();
      setCivilStatus("");
      setOtherCivil("");
      setFiles({
        approved_letter: "",
        nbi_clearance: "",
        police_clearance: "",
        barangay_clearance: "",
        asas_certificate: "",
        certificate_of_employment: "",
        company_id: "",
      });
    } catch (err) {
      toast.error("Network error while submitting form");
    }
  }
  return (
    <div className="min-h-screen bg-zinc-50 py-10 px-4 sm:px-6 lg:px-8 font-sans">
      <div className="mx-auto max-w-5xl bg-white p-8 shadow-md rounded-lg">
        <h1 className="text-2xl font-semibold mb-4 text-black">Passcon Form</h1>
        <h2 className="text-lg font-medium text-black">Personal Info</h2>
        <form
          className="space-y-6 text-black"
          onSubmit={handleSubmit}
          onReset={() => {
            setCivilStatus("");
            setOtherCivil("");
            setFiles({
              approved_letter: "",
              nbi_clearance: "",
              police_clearance: "",
              barangay_clearance: "",
              asas_certificate: "",
              certificate_of_employment: "",
              company_id: "",
            });
          }}
        >
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="email" className="block text-sm/6 font-medium text-black">Email Address</label>
              <div className="mt-2">
                <input id="email" name="email" type="email" className="block w-full rounded-md bg-white/5 px-3 py-1.5 text-base text-black outline-1 -outline-offset-1 outline-black/10 placeholder:text-gray-500 focus:outline-2 focus:-outline-offset-2 focus:outline-indigo-500 sm:text-sm/6 shadow-lg" />
              </div>
            </div>
            <div>
              <label htmlFor="contact_number" className="block text-sm/6 font-medium text-black">Contact Number</label>
              <div className="mt-2">
                <input id="contact_number" name="contact_number" type="text" className="block w-full rounded-md bg-white/5 px-3 py-1.5 text-base text-black outline-1 -outline-offset-1 outline-black/10 placeholder:text-gray-500 focus:outline-2 focus:-outline-offset-2 focus:outline-indigo-500 sm:text-sm/6 shadow-lg" />
              </div>
            </div>
            <div>
              <label htmlFor="lastname" className="block text-sm/6 font-medium text-black">Lastname</label>
              <div className="mt-2">
                <input id="lastname" name="lastname" type="text" className="block w-full rounded-md bg-white/5 px-3 py-1.5 text-base text-black outline-1 -outline-offset-1 outline-black/10 placeholder:text-gray-500 focus:outline-2 focus:-outline-offset-2 focus:outline-indigo-500 sm:text-sm/6 shadow-lg" />
              </div>
            </div>
            <div>
              <label htmlFor="firstname" className="block text-sm/6 font-medium text-black">Firstname</label>
              <div className="mt-2">
                <input id="firstname" name="firstname" type="text" className="block w-full rounded-md bg-white/5 px-3 py-1.5 text-base text-black outline-1 -outline-offset-1 outline-black/10 placeholder:text-gray-500 focus:outline-2 focus:-outline-offset-2 focus:outline-indigo-500 sm:text-sm/6 shadow-lg" />
              </div>
            </div>
            <div>
              <label htmlFor="midlename" className="block text-sm/6 font-medium text-black">Midlename</label>
              <div className="mt-2">
                <input id="midlename" name="midlename" type="text" className="block w-full rounded-md bg-white/5 px-3 py-1.5 text-base text-black outline-1 -outline-offset-1 outline-black/10 placeholder:text-gray-500 focus:outline-2 focus:-outline-offset-2 focus:outline-indigo-500 sm:text-sm/6 shadow-lg" />
              </div>
            </div>
            <div>
              <label htmlFor="position" className="block text-sm/6 font-medium text-black">Position</label>
              <div className="mt-2">
                <input id="position" name="position" type="text" className="block w-full rounded-md bg-white/5 px-3 py-1.5 text-base text-black outline-1 -outline-offset-1 outline-black/10 placeholder:text-gray-500 focus:outline-2 focus:-outline-offset-2 focus:outline-indigo-500 sm:text-sm/6 shadow-lg" />
              </div>
            </div>
            <div>
              <label htmlFor="address" className="block text-sm/6 font-medium text-black">Address</label>
              <div className="mt-2">
                <input id="address" name="address" type="text" className="block w-full rounded-md bg-white/5 px-3 py-1.5 text-base text-black outline-1 -outline-offset-1 outline-black/10 placeholder:text-gray-500 focus:outline-2 focus:-outline-offset-2 focus:outline-indigo-500 sm:text-sm/6 shadow-lg" />
              </div>
            </div>
            <div>
              <label htmlFor="dob" className="block text-sm/6 font-medium text-black">Date of Birth</label>
              <div className="mt-2">
                <input id="dob" name="dob" type="date" className="block w-full rounded-md bg-white/5 px-3 py-1.5 text-base text-black outline-1 -outline-offset-1 outline-black/10 placeholder:text-gray-500 focus:outline-2 focus:-outline-offset-2 focus:outline-indigo-500 sm:text-sm/6 shadow-lg" />
              </div>
            </div>
            <div>
              <label htmlFor="gender" className="block text-sm/6 font-medium text-black">Gender</label>
              <div className="mt-2">
                <select id="gender" name="gender" className="block w-full rounded-md bg-white/5 px-3 py-1.5 text-base text-black outline-1 -outline-offset-1 outline-black/10 placeholder:text-gray-500 focus:outline-2 focus:-outline-offset-2 focus:outline-indigo-500 sm:text-sm/6 shadow-lg">
                  <option />
                  <option>Male</option>
                  <option>Female</option>
                  <option>Other</option>
                </select>
              </div>
            </div>
            <div>
              <label htmlFor="civil_status_select" className="block text-sm/6 font-medium text-black">Civil Status</label>
              <div className="mt-2">
                <select
                  id="civil_status_select"
                  name="civil_status"
                  value={civilStatus}
                  onChange={(e) => {
                    setCivilStatus(e.target.value);
                    if (e.target.value !== "Other") setOtherCivil("");
                  }}
                  className="block w-full rounded-md bg-white/5 px-3 py-1.5 text-base text-black outline-1 -outline-offset-1 outline-black/10 placeholder:text-gray-500 focus:outline-2 focus:-outline-offset-2 focus:outline-indigo-500 sm:text-sm/6 shadow-lg"
                >
                  <option />
                  <option>Single</option>
                  <option>Annulled</option>
                  <option>Widowed</option>
                  <option>Separated</option>
                  <option>Other</option>
                </select>
              </div>
              {civilStatus === "Other" && (
                <div className="mt-2">
                  <input
                    id="civil_status_other"
                    name="civil_status_other"
                    value={otherCivil}
                    onChange={(e) => setOtherCivil(e.target.value)}
                    type="text"
                    placeholder="Please specify"
                    className="block w-full rounded-md bg-white/5 px-3 py-1.5 text-base text-black outline-1 -outline-offset-1 outline-black/10 placeholder:text-gray-500 focus:outline-2 focus:-outline-offset-2 focus:outline-indigo-500 sm:text-sm/6 shadow-lg"
                  />
                </div>
              )}
            </div>
          </div>

          <hr className="my-6 border-gray-200" />

          <h2 className="text-lg font-medium text-black">Family</h2>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="spouse_name" className="block text-sm/6 font-medium text-black">Spouse Name</label>
              <div className="mt-2">
                <input id="spouse_name" name="spouse_name" type="text" className="block w-full rounded-md bg-white/5 px-3 py-1.5 text-base text-black outline-1 -outline-offset-1 outline-black/10 placeholder:text-gray-500 focus:outline-2 focus:-outline-offset-2 focus:outline-indigo-500 sm:text-sm/6 shadow-lg" />
              </div>
            </div>
            <div>
              <label htmlFor="spouse_occupation" className="block text-sm/6 font-medium text-black">Spouse Occupation</label>
              <div className="mt-2">
                <input id="spouse_occupation" name="spouse_occupation" type="text" className="block w-full rounded-md bg-white/5 px-3 py-1.5 text-base text-black outline-1 -outline-offset-1 outline-black/10 placeholder:text-gray-500 focus:outline-2 focus:-outline-offset-2 focus:outline-indigo-500 sm:text-sm/6 shadow-lg" />
              </div>
            </div>
            <div>
              <label htmlFor="father_name" className="block text-sm/6 font-medium text-black">Father's Name</label>
              <div className="mt-2">
                <input id="father_name" name="father_name" type="text" className="block w-full rounded-md bg-white/5 px-3 py-1.5 text-base text-black outline-1 -outline-offset-1 outline-black/10 placeholder:text-gray-500 focus:outline-2 focus:-outline-offset-2 focus:outline-indigo-500 sm:text-sm/6 shadow-lg" />
              </div>
            </div>
            <div>
              <label htmlFor="father_occupation" className="block text-sm/6 font-medium text-black">Father's Occupation/Status</label>
              <div className="mt-2">
                <input id="father_occupation" name="father_occupation" type="text" className="block w-full rounded-md bg-white/5 px-3 py-1.5 text-base text-black outline-1 -outline-offset-1 outline-black/10 placeholder:text-gray-500 focus:outline-2 focus:-outline-offset-2 focus:outline-indigo-500 sm:text-sm/6 shadow-lg" />
              </div>
            </div>
            <div>
              <label htmlFor="father_dob" className="block text-sm/6 font-medium text-black">Father's Birth Date</label>
              <div className="mt-2">
                <input id="father_dob" name="father_dob" type="date" className="block w-full rounded-md bg-white/5 px-3 py-1.5 text-base text-black outline-1 -outline-offset-1 outline-black/10 placeholder:text-gray-500 focus:outline-2 focus:-outline-offset-2 focus:outline-indigo-500 sm:text-sm/6 shadow-lg" />
              </div>
            </div>
            <div>
              <label htmlFor="mother_name" className="block text-sm/6 font-medium text-black">Mother's Name</label>
              <div className="mt-2">
                <input id="mother_name" name="mother_name" type="text" className="block w-full rounded-md bg-white/5 px-3 py-1.5 text-base text-black outline-1 -outline-offset-1 outline-black/10 placeholder:text-gray-500 focus:outline-2 focus:-outline-offset-2 focus:outline-indigo-500 sm:text-sm/6 shadow-lg" />
              </div>
            </div>
            <div>
              <label htmlFor="mother_occupation" className="block text-sm/6 font-medium text-black">Mother's Occupation/Status</label>
              <div className="mt-2">
                <input id="mother_occupation" name="mother_occupation" type="text" className="block w-full rounded-md bg-white/5 px-3 py-1.5 text-base text-black outline-1 -outline-offset-1 outline-black/10 placeholder:text-gray-500 focus:outline-2 focus:-outline-offset-2 focus:outline-indigo-500 sm:text-sm/6 shadow-lg" />
              </div>
            </div>
            <div>
              <label htmlFor="mother_dob" className="block text-sm/6 font-medium text-black">Mother's Birth Date</label>
              <div className="mt-2">
                <input id="mother_dob" name="mother_dob" type="date" className="block w-full rounded-md bg-white/5 px-3 py-1.5 text-base text-black outline-1 -outline-offset-1 outline-black/10 placeholder:text-gray-500 focus:outline-2 focus:-outline-offset-2 focus:outline-indigo-500 sm:text-sm/6 shadow-lg" />
              </div>
            </div>
          </div>

          <hr className="my-6 border-gray-200" />

          <h2 className="text-lg font-medium text-black">Education</h2>
          <div className="grid grid-cols-1 gap-4">
            <div className="sm:grid sm:grid-cols-3 sm:gap-4">
              <div>
                <label htmlFor="college" className="block text-sm/6 font-medium text-black">College</label>
                <div className="mt-2">
                  <input id="college" name="college" type="text" className="block w-full rounded-md bg-white/5 px-3 py-1.5 text-base text-black outline-1 -outline-offset-1 outline-black/10 placeholder:text-gray-500 focus:outline-2 focus:-outline-offset-2 focus:outline-indigo-500 sm:text-sm/6 shadow-lg" />
                </div>
              </div>
              <div>
                <label htmlFor="college_course" className="block text-sm/6 font-medium text-black">Course</label>
                <div className="mt-2">
                  <input id="college_course" name="college_course" type="text" className="block w-full rounded-md bg-white/5 px-3 py-1.5 text-base text-black outline-1 -outline-offset-1 outline-black/10 placeholder:text-gray-500 focus:outline-2 focus:-outline-offset-2 focus:outline-indigo-500 sm:text-sm/6 shadow-lg" />
                </div>
              </div>
              <div>
                <label htmlFor="college_grad" className="block text-sm/6 font-medium text-black">Date Graduated</label>
                <div className="mt-2">
                  <input id="college_grad" name="college_grad" type="date" className="block w-full rounded-md bg-white/5 px-3 py-1.5 text-base text-black outline-1 -outline-offset-1 outline-black/10 placeholder:text-gray-500 focus:outline-2 focus:-outline-offset-2 focus:outline-indigo-500 sm:text-sm/6 shadow-lg" />
                </div>
              </div>
            </div>

            <div className="sm:grid sm:grid-cols-2 sm:gap-4">
              <div>
                <label htmlFor="highschool" className="block text-sm/6 font-medium text-black">High School</label>
                <div className="mt-2">
                  <input id="highschool" name="highschool" type="text" className="block w-full rounded-md bg-white/5 px-3 py-1.5 text-base text-black outline-1 -outline-offset-1 outline-black/10 placeholder:text-gray-500 focus:outline-2 focus:-outline-offset-2 focus:outline-indigo-500 sm:text-sm/6 shadow-lg" />
                </div>
              </div>
              <div>
                <label htmlFor="highschool_grad" className="block text-sm/6 font-medium text-black">Date Graduated</label>
                <div className="mt-2">
                  <input id="highschool_grad" name="highschool_grad" type="date" className="block w-full rounded-md bg-white/5 px-3 py-1.5 text-base text-black outline-1 -outline-offset-1 outline-black/10 placeholder:text-gray-500 focus:outline-2 focus:-outline-offset-2 focus:outline-indigo-500 sm:text-sm/6 shadow-lg" />
                </div>
              </div>
            </div>

            <div className="sm:grid sm:grid-cols-2 sm:gap-4">
              <div>
                <label htmlFor="elementary" className="block text-sm/6 font-medium text-black">Elementary School</label>
                <div className="mt-2">
                  <input id="elementary" name="elementary" type="text" className="block w-full rounded-md bg-white/5 px-3 py-1.5 text-base text-black outline-1 -outline-offset-1 outline-black/10 placeholder:text-gray-500 focus:outline-2 focus:-outline-offset-2 focus:outline-indigo-500 sm:text-sm/6 shadow-lg" />
                </div>
              </div>
              <div>
                <label htmlFor="elementary_grad" className="block text-sm/6 font-medium text-black">Date Graduated</label>
                <div className="mt-2">
                  <input id="elementary_grad" name="elementary_grad" type="date" className="block w-full rounded-md bg-white/5 px-3 py-1.5 text-base text-black outline-1 -outline-offset-1 outline-black/10 placeholder:text-gray-500 focus:outline-2 focus:-outline-offset-2 focus:outline-indigo-500 sm:text-sm/6 shadow-lg" />
                </div>
              </div>
            </div>
          </div>

          <hr className="my-6 border-gray-200" />

          <h2 className="text-lg font-medium text-black">Employment History</h2>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="company_name" className="block text-sm/6 font-medium text-black">Company Name</label>
              <div className="mt-2">
                <input id="company_name" name="company_name" type="text" className="block w-full rounded-md bg-white/5 px-3 py-1.5 text-base text-black outline-1 -outline-offset-1 outline-black/10 placeholder:text-gray-500 focus:outline-2 focus:-outline-offset-2 focus:outline-indigo-500 sm:text-sm/6 shadow-lg" />
              </div>
            </div>
            <div>
              <label htmlFor="company_address" className="block text-sm/6 font-medium text-black">Company Address</label>
              <div className="mt-2">
                <input id="company_address" name="company_address" type="text" className="block w-full rounded-md bg-white/5 px-3 py-1.5 text-base text-black outline-1 -outline-offset-1 outline-black/10 placeholder:text-gray-500 focus:outline-2 focus:-outline-offset-2 focus:outline-indigo-500 sm:text-sm/6 shadow-lg" />
              </div>
            </div>

            <div>
              <label htmlFor="company_position" className="block text-sm/6 font-medium text-black">Position (at Company)</label>
              <div className="mt-2">
                <input id="company_position" name="company_position" type="text" className="block w-full rounded-md bg-white/5 px-3 py-1.5 text-base text-black outline-1 -outline-offset-1 outline-black/10 placeholder:text-gray-500 focus:outline-2 focus:-outline-offset-2 focus:outline-indigo-500 sm:text-sm/6 shadow-lg" />
              </div>
            </div>
            <div>
              <label htmlFor="reason_for_leaving" className="block text-sm/6 font-medium text-black">Reason for Leaving</label>
              <div className="mt-2">
                <input id="reason_for_leaving" name="reason_for_leaving" type="text" className="block w-full rounded-md bg-white/5 px-3 py-1.5 text-base text-black outline-1 -outline-offset-1 outline-black/10 placeholder:text-gray-500 focus:outline-2 focus:-outline-offset-2 focus:outline-indigo-500 sm:text-sm/6 shadow-lg" />
              </div>
            </div>
          </div>

          <hr className="my-6 border-gray-200" />

          <h2 className="text-lg font-medium text-black">Contact Person (In Case of Emergency)</h2>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label htmlFor="emergency_fullname" className="block text-sm/6 font-medium text-black">Fullname</label>
              <div className="mt-2">
                <input id="emergency_fullname" name="emergency_fullname" type="text" className="block w-full rounded-md bg-white/5 px-3 py-1.5 text-base text-black outline-1 -outline-offset-1 outline-black/10 placeholder:text-gray-500 focus:outline-2 focus:-outline-offset-2 focus:outline-indigo-500 sm:text-sm/6 shadow-lg" />
              </div>
            </div>
            <div>
              <label htmlFor="emergency_address" className="block text-sm/6 font-medium text-black">Address</label>
              <div className="mt-2">
                <input id="emergency_address" name="emergency_address" type="text" className="block w-full rounded-md bg-white/5 px-3 py-1.5 text-base text-black outline-1 -outline-offset-1 outline-black/10 placeholder:text-gray-500 focus:outline-2 focus:-outline-offset-2 focus:outline-indigo-500 sm:text-sm/6 shadow-lg" />
              </div>
            </div>
            <div>
              <label htmlFor="emergency_contact" className="block text-sm/6 font-medium text-black">Contact Number</label>
              <div className="mt-2">
                <input id="emergency_contact" name="emergency_contact" type="text" className="block w-full rounded-md bg-white/5 px-3 py-1.5 text-base text-black outline-1 -outline-offset-1 outline-black/10 placeholder:text-gray-500 focus:outline-2 focus:-outline-offset-2 focus:outline-indigo-500 sm:text-sm/6 shadow-lg" />
              </div>
            </div>
          </div>

          <hr className="my-6 border-gray-200" />

          <h2 className="text-lg font-medium text-black">Documents</h2>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="approved_letter" className="block text-sm/6 font-medium text-black">Copy of Approved Letter of Request from Company</label>
              <div className="mt-2 flex items-center gap-3">
                <input
                  id="approved_letter"
                  name="approved_letter"
                  type="file"
                  className="hidden"
                  onChange={(e) => setFiles(prev => ({ ...prev, approved_letter: e.target.files?.[0] || null }))}
                />
                <label htmlFor="approved_letter" className="inline-flex cursor-pointer items-center gap-2 rounded-md bg-indigo-600 px-3 py-1.5 text-sm font-medium text-white shadow-lg hover:bg-indigo-700">Choose File</label>
                <span className="text-sm text-gray-600">{files.approved_letter?.name || "No file chosen"}</span>
              </div>
            </div>
            <div>
              <label htmlFor="nbi_clearance" className="block text-sm/6 font-medium text-black">NBI Clearance</label>
              <div className="mt-2 flex items-center gap-3">
                <input id="nbi_clearance" name="nbi_clearance" type="file" className="hidden" onChange={(e) => setFiles(prev => ({ ...prev, nbi_clearance: e.target.files?.[0] || null }))} />
                <label htmlFor="nbi_clearance" className="inline-flex cursor-pointer items-center gap-2 rounded-md bg-indigo-600 px-3 py-1.5 text-sm font-medium text-white shadow-lg hover:bg-indigo-700">Choose File</label>
                <span className="text-sm text-gray-600">{files.nbi_clearance?.name || "No file chosen"}</span>
              </div>
            </div>
            <div>
              <label htmlFor="police_clearance" className="block text-sm/6 font-medium text-black">Police Clearance</label>
              <div className="mt-2 flex items-center gap-3">
                <input id="police_clearance" name="police_clearance" type="file" className="hidden" onChange={(e) => setFiles(prev => ({ ...prev, police_clearance: e.target.files?.[0] || null }))} />
                <label htmlFor="police_clearance" className="inline-flex cursor-pointer items-center gap-2 rounded-md bg-indigo-600 px-3 py-1.5 text-sm font-medium text-white shadow-lg hover:bg-indigo-700">Choose File</label>
                <span className="text-sm text-gray-600">{files.police_clearance?.name || "No file chosen"}</span>
              </div>
            </div>
            <div>
              <label htmlFor="barangay_clearance" className="block text-sm/6 font-medium text-black">Barangay Clearance</label>
              <div className="mt-2 flex items-center gap-3">
                <input id="barangay_clearance" name="barangay_clearance" type="file" className="hidden" onChange={(e) => setFiles(prev => ({ ...prev, barangay_clearance: e.target.files?.[0] || null }))} />
                <label htmlFor="barangay_clearance" className="inline-flex cursor-pointer items-center gap-2 rounded-md bg-indigo-600 px-3 py-1.5 text-sm font-medium text-white shadow-lg hover:bg-indigo-700">Choose File</label>
                <span className="text-sm text-gray-600">{files.barangay_clearance?.name || "No file chosen"}</span>
              </div>
            </div>
            <div>
              <label htmlFor="asas_certificate" className="block text-sm/6 font-medium text-black">ASAS Certificate</label>
              <div className="mt-2 flex items-center gap-3">
                <input id="asas_certificate" name="asas_certificate" type="file" className="hidden" onChange={(e) => setFiles(prev => ({ ...prev, asas_certificate: e.target.files?.[0] || null }))} />
                <label htmlFor="asas_certificate" className="inline-flex cursor-pointer items-center gap-2 rounded-md bg-indigo-600 px-3 py-1.5 text-sm font-medium text-white shadow-lg hover:bg-indigo-700">Choose File</label>
                <span className="text-sm text-gray-600">{files.asas_certificate?.name || "No file chosen"}</span>
              </div>
            </div>
            <div>
              <label htmlFor="certificate_of_employment" className="block text-sm/6 font-medium text-black">Certificate of Employment</label>
              <div className="mt-2 flex items-center gap-3">
                <input id="certificate_of_employment" name="certificate_of_employment" type="file" className="hidden" onChange={(e) => setFiles(prev => ({ ...prev, certificate_of_employment: e.target.files?.[0] || null }))} />
                <label htmlFor="certificate_of_employment" className="inline-flex cursor-pointer items-center gap-2 rounded-md bg-indigo-600 px-3 py-1.5 text-sm font-medium text-white shadow-lg hover:bg-indigo-700">Choose File</label>
                <span className="text-sm text-gray-600">{files.certificate_of_employment?.name || "No file chosen"}</span>
              </div>
            </div>
            <div>
              <label htmlFor="company_id" className="block text-sm/6 font-medium text-black">Company ID</label>
              <div className="mt-2 flex items-center gap-3">
                <input id="company_id" name="company_id" type="file" className="hidden" onChange={(e) => setFiles(prev => ({ ...prev, company_id: e.target.files?.[0] || null }))} />
                <label htmlFor="company_id" className="inline-flex cursor-pointer items-center gap-2 rounded-md bg-indigo-600 px-3 py-1.5 text-sm font-medium text-white shadow-lg hover:bg-indigo-700">Choose File</label>
                <span className="text-sm text-gray-600">{files.company_id?.name || "No file chosen"}</span>
              </div>
            </div>
          </div>

          <div className="flex items-center justify-end gap-3">
            <button
              type="reset"
              className="px-4 py-2 rounded-md border border-gray-300 hover:bg-gray-100 hover:border-gray-400 transition-colors duration-150"
            >
              Reset
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded-md bg-indigo-600 text-white hover:bg-indigo-700 hover:shadow-md focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-colors duration-150"
            >
              Submit
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
