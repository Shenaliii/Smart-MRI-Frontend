import React, { useState } from 'react';
import { 
  User, Calendar, Droplet, Phone, Mail, 
  MapPin, Users, FileText, Save, PlusCircle, 
  Check
} from 'lucide-react';
import { patientAPI } from '../../services/api';
import toast from 'react-hot-toast';
import { QRCodeCanvas } from 'qrcode.react';

const PatientRegistrationForm = ({onClose,onPatientAdded}) => {
  const [formData, setFormData] = useState({
    full_name: "",
    date_of_birth: "",
    gender: "",
    bloodGroup: "",
    mobile: "",
    email: "",
    address: "",
    guardian_name: "",
    guardian_mobile_Number: "",
    medical_History: ""
  });

  const bloodGroups = ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"];
  const genders = ["male", "female", "other"];

  const[isLoading,setIsLoading]=useState(false);
  const [submissionSuccess, setSubmissionSuccess] = useState(false);
  const [generatedPatientId, setGeneratedPatientId] = useState(null);
  const [qrData, setQrData] = useState(null);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

 const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    try{
        const response=await patientAPI.createNewPatient(formData);
        
        setGeneratedPatientId(response.patient_id);

        //create qrdata
        const qrDataObj={
          patientId:response.patient_id.toString(),
          name:formData.full_name,
          mobile:formData.mobile,
          timestamp:new Date().toISOString(),
          type:"patient"
        };

        setQrData(JSON.stringify(qrDataObj));
        setSubmissionSuccess(true);

        toast.success('patient Created Successfully');
        console.log("Patient Registered",response.patient_id);
        
        //reset form
        /*setFormData({
            full_name: "",
            date_of_birth: "",
            gender: "",
            bloodGroup: "",
            mobile: "",
            email: "",
            address: "",
            guardian_name: "",
            guardian_mobile_Number: "",
            medical_History: ""
        })*/

        if(onPatientAdded){
            onPatientAdded();
        }

    }catch(error){
        console.log("Patient Registry Error",error);
        toast.error(error?.messaage||'patient Registry Failed');

    }finally{
        setIsLoading(false)
    }

 }

  const formatDateForDisplay = (dateStr) => {
    if (!dateStr) return "";
    const date = new Date(dateStr);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const downloadQRCode = () => {
    const canvas = document.getElementById('patient-qr');

    if(!canvas){
      toast.error('QR code not available');
      return;
    }

    try{

      const pngUrl = canvas
        .toDataURL('image/png')
        .replace('image/png', 'image/octet-stream');

      const downloadLink = document.createElement('a');
      downloadLink.href = pngUrl;
      downloadLink.download = `patient_${generatedPatientId}_QR.png`;
      document.body.appendChild(downloadLink);
      downloadLink.click();
      document.body.removeChild(downloadLink);

      toast.success('Qr code downloaded successfully!')
    }catch(error){
      console.error('QR download error:',error);
      toast.error('Failed to download QR code');
    } 
  };

  const copyPatientId=()=>{
    if(generatedPatientId){
      navigator.clipboard.writeText(generatedPatientId.toString())
      .then(()=>toast.success('Patient ID copied to clipboard'))
      .catch(()=>toast.error('Failed to copy'));
    }
  }

  const getQRCodeValue=()=>{
    if(!generatedPatientId) return "";

    return JSON.stringify({
      patientId:generatedPatientId.toString(),
      name:formData.full_name,
      mobile:formData.mobile,
      type:"patient",
      timestamp:new Date().toISOString()
    });
  };

  return (
    <div className="min-h-screen bg-primary-bg p-4 md:p-8">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="mb-8 text-center">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-r from-teal-500 to-cyan-500 rounded-full mb-4">
            <User className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-3xl md:text-4xl font-bold text-secondary-text mb-2">
            Patient Registration
          </h1>
          <p className="text-white/50">
            Complete the form below to register a new patient
          </p>
        </div>

        {submissionSuccess && (
        <div className="bg-panel-bg/30 rounded-2xl p-6 mb-6 text-center">
        <Check className="w-12 h-12 text-green-500 mx-auto mb-3" />
        
        <h3 className="text-xl font-bold text-secondary-text mb-2">
        Patient Registered Successfully
        </h3>

        <p className="mb-4 text-gray-600">
        Patient ID: <strong>{generatedPatientId}</strong>
        <button onClick={copyPatientId}
              className="text-sm text-blue-500 hover:text-blue-600 underline">
                Copy
              </button>
        </p>

        <div className='flex items-center justify-center'>

        {qrData && (

            <QRCodeCanvas
            id="patient-qr"
            value={qrData}
            size={256}
            level="H"
            margin={5}
            bgColor='#FFFFFF'
            fgColor="#000000"
            includeMargin={true}
            />
        )}
        
        </div>

        <button
            onClick={downloadQRCode}
            className="mt-4 px-6 py-2 bg-accent text-primary-bg rounded-lg font-medium hover:opacity-90"
        >
        Download QR Code
        </button>

        <button
        onClick={onClose}
        className="block mt-3 mx-auto text-sm text-gray-500 hover:underline"
        >
        Close
        </button>
        </div>

        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Panel - Form */}
          {!submissionSuccess && (
            <div className="lg:col-span-2">
            
            <form onSubmit={handleSubmit} className="bg-panel-bg/20 backdrop-blur-xl rounded-2xl shadow-xl p-6 md:p-8">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Personal Information Section */}
                <div className="md:col-span-2">
                  <h2 className="text-xl font-semibold text-bg mb-4 pb-2 border-b border-gray-200 flex items-center">
                    <User className="w-5 h-5 mr-2 text-[#1E3A8A]" />
                    Personal Information
                  </h2>
                </div>

                {/* Full Name */}
                <div className="space-y-2">
                  <label className="flex items-center text-sm font-medium text-gray-700">
                    <User className="w-4 h-4 mr-1" />
                    Full Name *
                  </label>
                  <div className="relative">
                    <input
                      type="text"
                      name="full_name"
                      value={formData.full_name}
                      onChange={handleChange}
                      required
                      className="w-full px-4 py-3 pl-10 border border-gray-300 rounded-xl focus:ring-2 focus:ring-teal-500 focus:border-transparent transition-all duration-200"
                      placeholder="Enter full name"
                    />
                    <User className="absolute left-3 top-3.5 w-4 h-4 text-gray-400" />
                  </div>
                </div>

                {/* Date of Birth */}
                <div className="space-y-2">
                  <label className="flex items-center text-sm font-medium text-gray-700">
                    <Calendar className="w-4 h-4 mr-1" />
                    Date of Birth *
                  </label>
                  <div className="relative">
                    <input
                      type="date"
                      name="date_of_birth"
                      value={formData.date_of_birth}
                      onChange={handleChange}
                      required
                      className="w-full px-4 py-3 pl-10 border border-gray-300 rounded-xl focus:ring-2 focus:ring-teal-500 focus:border-transparent transition-all duration-200"
                    />
                    <Calendar className="absolute left-3 top-3.5 w-4 h-4 text-gray-400" />
                  </div>
                  {formData.date_of_birth && (
                    <p className="text-sm text-teal-600 font-medium">
                      {formatDateForDisplay(formData.date_of_birth)}
                    </p>
                  )}
                </div>

                {/* Gender */}
                <div className="space-y-2">
                  <label className="text-sm font-medium text-gray-700">
                    Gender *
                  </label>
                  <div className="flex space-x-4">
                    {genders.map(gender => (
                      <label
                        key={gender}
                        className={`flex-1 px-4 py-3 border rounded-xl text-center cursor-pointer transition-all duration-200 ${
                          formData.gender === gender
                            ? 'border-teal-500 bg-teal-50 text-teal-600 font-medium'
                            : 'border-gray-300 hover:border-teal-300'
                        }`}
                      >
                        <input
                          type="radio"
                          name="gender"
                          value={gender}
                          checked={formData.gender === gender}
                          onChange={handleChange}
                          className="hidden"
                          required
                        />
                        {gender.charAt(0).toUpperCase() + gender.slice(1)}
                      </label>
                    ))}
                  </div>
                </div>

                {/* Blood Group */}
                <div className="space-y-2">
                  <label className="flex items-center text-sm font-medium text-gray-700">
                    <Droplet className="w-4 h-4 mr-1" />
                    Blood Group
                  </label>
                  <div className="grid grid-cols-4 gap-2">
                    {bloodGroups.map(group => (
                      <label
                        key={group}
                        className={`px-3 py-2 border rounded-lg text-center cursor-pointer transition-all duration-200 ${
                          formData.bloodGroup === group
                            ? 'border-red-500 bg-red-50 text-red-600 font-medium'
                            : 'border-gray-300 hover:border-red-300'
                        }`}
                      >
                        <input
                          type="radio"
                          name="bloodGroup"
                          value={group}
                          checked={formData.bloodGroup === group}
                          onChange={handleChange}
                          className="hidden"
                        />
                        {group}
                      </label>
                    ))}
                  </div>
                </div>

                {/* Contact Information Section */}
                <div className="md:col-span-2 mt-4">
                  <h2 className="text-xl font-semibold text-secondary-text mb-4 pb-2 border-b border-gray-200 flex items-center">
                    <Phone className="w-5 h-5 mr-2 text-[#1E3A8A]" />
                    Contact Information
                  </h2>
                </div>

                {/* Mobile */}
                <div className="space-y-2">
                  <label className="flex items-center text-sm font-medium text-gray-700">
                    <Phone className="w-4 h-4 mr-1" />
                    Mobile Number *
                  </label>
                  <div className="relative">
                    <div className="absolute left-3 top-3.5 text-gray-600">+94</div>
                    <input
                      type="tel"
                      name="mobile"
                      value={formData.mobile}
                      onChange={handleChange}
                      required
                      pattern="[0-9]{9,10}"
                      className="w-full px-4 py-3 pl-16 border border-gray-300 rounded-xl focus:ring-2 focus:ring-teal-500 focus:border-transparent transition-all duration-200"
                      placeholder="0771234567"
                    />
                  </div>
                </div>

                {/* Email */}
                <div className="space-y-2">
                  <label className="flex items-center text-sm font-medium text-gray-700">
                    <Mail className="w-4 h-4 mr-1" />
                    Email Address
                  </label>
                  <div className="relative">
                    <input
                      type="email"
                      name="email"
                      value={formData.email}
                      onChange={handleChange}
                      className="w-full px-4 py-3 pl-10 border border-gray-300 rounded-xl focus:ring-2 focus:ring-teal-500 focus:border-transparent transition-all duration-200"
                      placeholder="patient@example.com"
                    />
                    <Mail className="absolute left-3 top-3.5 w-4 h-4 text-gray-400" />
                  </div>
                </div>

                {/* Address */}
                <div className="md:col-span-2 space-y-2">
                  <label className="flex items-center text-sm font-medium text-gray-700">
                    <MapPin className="w-4 h-4 mr-1" />
                    Address
                  </label>
                  <div className="relative">
                    <textarea
                      name="address"
                      value={formData.address}
                      onChange={handleChange}
                      rows="2"
                      className="w-full px-4 py-3 pl-10 border border-gray-300 rounded-xl focus:ring-2 focus:ring-teal-500 focus:border-transparent transition-all duration-200 resize-none"
                      placeholder="Enter complete address"
                    />
                    <MapPin className="absolute left-3 top-3.5 w-4 h-4 text-gray-400" />
                  </div>
                </div>

                {/* Guardian Information Section */}
                <div className="md:col-span-2 mt-4">
                  <h2 className="text-xl font-semibold text-secondary-text mb-4 pb-2 border-b border-gray-200 flex items-center">
                    <Users className="w-5 h-5 mr-2 text-[#1E3A8A]" />
                    Guardian Information
                  </h2>
                </div>

                {/* Guardian Name */}
                <div className="space-y-2">
                  <label className="text-sm font-medium text-gray-700">
                    Guardian Name
                  </label>
                  <input
                    type="text"
                    name="guardian_name"
                    value={formData.guardian_name}
                    onChange={handleChange}
                    className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-teal-500 focus:border-transparent transition-all duration-200"
                    placeholder="Guardian's full name"
                  />
                </div>

                {/* Guardian Mobile */}
                <div className="space-y-2">
                  <label className="text-sm font-medium text-gray-700">
                    Guardian Mobile Number
                  </label>
                  <div className="relative">
                    <div className="absolute left-3 top-3.5 text-gray-600">+94</div>
                    <input
                      type="tel"
                      name="guardian_mobile_Number"
                      value={formData.guardian_mobile_Number}
                      onChange={handleChange}
                      pattern="[0-9]{9,10}"
                      className="w-full px-4 py-3 pl-16 border border-gray-300 rounded-xl focus:ring-2 focus:ring-teal-500 focus:border-transparent transition-all duration-200"
                      placeholder="0771234567"
                    />
                  </div>
                </div>

                {/* Medical History */}
                <div className="md:col-span-2 space-y-2">
                  <label className="flex items-center text-sm font-medium text-gray-700">
                    <FileText className="w-4 h-4 mr-1" />
                    Medical History
                  </label>
                  <div className="relative">
                    <textarea
                      name="medical_History"
                      value={formData.medical_History}
                      onChange={handleChange}
                      rows="3"
                      className="w-full px-4 py-3 pl-10 border border-gray-300 rounded-xl focus:ring-2 focus:ring-teal-500 focus:border-transparent transition-all duration-200 resize-none"
                      placeholder="Enter medical conditions, allergies, previous surgeries, etc."
                    />
                    <FileText className="absolute left-3 top-3.5 w-4 h-4 text-gray-400" />
                  </div>
                </div>

                {/* Submit Button */}
                <div className="md:col-span-2 mt-8">
                  <button
                    type="submit"
                    className="w-full py-4 px-6 bg-gradient-to-r from-accent to-[#b3e226] text-primary-bg font-semibold rounded-xl hover:from-[#b3e226] hover:to-transparent transition-all duration-300 transform hover:-translate-y-1 hover:shadow-xl flex items-center justify-center"
                  >
                    <Save className="w-5 h-5 mr-2" />
                    Register Patient
                  </button>
                </div>
              </div>
            </form>
          </div>)}

          {/* Right Panel - Preview */}
        {!submissionSuccess && (
          <div className="lg:col-span-1">
            <div className="bg-panel-bg/20 rounded-2xl shadow-xl p-6 md:p-8 sticky top-8">
              <h2 className="text-xl font-semibold text-secondary-text mb-6 pb-2 border-b border-gray-200">
                Patient Preview
              </h2>
              
              {!formData.full_name ? (
                <div className="text-center py-12">
                  <div className="w-20 h-20 bg-gradient-to-br from-cyan-100 to-teal-100 rounded-full flex items-center justify-center mx-auto mb-4">
                    <User className="w-10 h-10 text-[#1E3A8A]" />
                  </div>
                  <p className="text-secondary-text">
                    Fill the form to see patient preview
                  </p>
                </div>
              ) : (
                <div className="space-y-6">
                  {/* Patient Card */}
                  <div className="bg-gradient-to-r from-[#1E90FF]/10 to-transparent rounded-xl p-5 border border-cyan-200">
                    <div className="flex items-start space-x-4">
                      <div className="w-16 h-16 bg-gradient-to-r from-[#1E90FF]/10 to-transparent rounded-full flex items-center justify-center text-white font-bold text-lg">
                        {formData.full_name.split(' ').map(n => n[0]).join('')}
                      </div>
                      <div className="flex-1">
                        <h3 className="font-bold text-xl text-white/50">{formData.full_name}</h3>
                        <div className="flex items-center mt-2 space-x-3 text-sm">
                          {formData.gender && (
                            <span className="px-3 py-1 bg-white rounded-full border border-cyan-200 text-cyan-700">
                              {formData.gender}
                            </span>
                          )}
                          {formData.bloodGroup && (
                            <span className="px-3 py-1 bg-white rounded-full border border-red-200 text-red-600 font-medium">
                              {formData.bloodGroup}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Details */}
                  <div className="space-y-4">
                    <div className="flex items-center space-x-3">
                      <Calendar className="w-5 h-5 text-gray-400" />
                      <div>
                        <p className="text-sm text-gray-500">Date of Birth</p>
                        <p className="font-medium">{formatDateForDisplay(formData.date_of_birth) || "Not provided"}</p>
                      </div>
                    </div>

                    <div className="flex items-center space-x-3">
                      <Phone className="w-5 h-5 text-gray-400" />
                      <div>
                        <p className="text-sm text-gray-500">Mobile</p>
                        <p className="font-medium">{formData.mobile || "Not provided"}</p>
                      </div>
                    </div>

                    {formData.email && (
                      <div className="flex items-center space-x-3">
                        <Mail className="w-5 h-5 text-gray-400" />
                        <div>
                          <p className="text-sm text-gray-500">Email</p>
                          <p className="font-medium">{formData.email}</p>
                        </div>
                      </div>
                    )}

                    {formData.address && (
                      <div className="flex items-start space-x-3">
                        <MapPin className="w-5 h-5 text-gray-400 mt-1" />
                        <div>
                          <p className="text-sm text-gray-500">Address</p>
                          <p className="font-medium">{formData.address}</p>
                        </div>
                      </div>
                    )}

                    {(formData.guardian_name || formData.guardian_mobile_Number) && (
                      <div className="pt-4 border-t border-gray-200">
                        <p className="text-sm font-medium text-gray-700 mb-2">Guardian Information</p>
                        {formData.guardian_name && (
                          <p className="text-sm">{formData.guardian_name}</p>
                        )}
                        {formData.guardian_mobile_Number && (
                          <p className="text-sm text-gray-600">{formData.guardian_mobile_Number}</p>
                        )}
                      </div>
                    )}

                    {formData.medical_History && (
                      <div className="pt-4 border-t border-gray-200">
                        <p className="text-sm font-medium text-gray-700 mb-2">Medical History</p>
                        <p className="text-sm text-gray-600">{formData.medical_History}</p>
                      </div>
                    )}
                  </div>

                  {/* Quick Stats */}
                  <div className="grid grid-cols-2 gap-3 pt-4 border-t border-gray-200">
                    <div className="text-center p-3 bg-cyan-50 rounded-lg">
                      <p className="text-2xl font-bold text-cyan-600">
                        {formData.date_of_birth ? 
                          Math.floor((new Date() - new Date(formData.date_of_birth)) / (365.25 * 24 * 60 * 60 * 1000)) 
                          : "--"}
                      </p>
                      <p className="text-xs text-gray-500">Age</p>
                    </div>
                    <div className="text-center p-3 bg-teal-50 rounded-lg">
                      <p className="text-2xl font-bold text-teal-600">
                        {formData.mobile ? "✓" : "--"}
                      </p>
                      <p className="text-xs text-gray-500">Contact Verified</p>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
          )}
        </div>
        
      </div>
    </div>
  );
};

export default PatientRegistrationForm;