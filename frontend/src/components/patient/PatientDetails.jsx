import { Download, X } from 'lucide-react'
import React from 'react'
import toast from 'react-hot-toast';

export default function PatientDetails({patient,onClose}) {

    const calculateAge = (dob) => {
    const today = new Date();
    const pdob = new Date(dob);
    let age = today.getFullYear() - pdob.getFullYear();
   
    const monthDiff = today.getMonth() - pdob.getMonth();
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < pdob.getDate())) {
      age--;
    }
    
    return age;
  }

  const handleQRDownload=async()=>{

    try{
        const QRCode=await import('qrcode');

        const qrData=JSON .stringify({
            patientId:patient.patient_id,
            name:patient.full_name,
            mobile:patient.mobile,
            timestamp:new Date().toISOString(),
            type:"patient"
        });

        const url=await QRCode.toDataURL(qrData,{
            width:250,
            margin:2,
            color:{
                dark:"#000000",
                light:"#FFFFFF"
            }
        });

        const downloadLink=document.createElement('a');
        downloadLink.href=url;
        downloadLink.download=`patient_${patient.patient_id}_QR.png`;
        document.body.appendChild(downloadLink);
        downloadLink.click();
        document.body.removeChild(downloadLink);

        toast.success('QR code downloaded Successfully');
    }catch(error){
        console.error("QR downloaded Error",error);
        toast.error("Failed to download QR code");
    }
  };

  return (
    <div className='bg-panel-bg/20 p-6'>
        <div className='flex justify-between m-8 gap-8'>
            <p className='text-xl text-secondary-text font-medium'>Patient Details</p>
            <button onClick={onClose}>
                <X />
            </button>
            
        </div>
        <div className='border-t border-white/10'></div>
        <div className='flex flex-col items-center m-6'>
            <div className="w-16 h-16 bg-gradient-to-br from-[#1E90FF] to-[#2DD4BF] to-transparent rounded-full flex items-center justify-center text-white font-bold text-lg">
                {patient.full_name.split(' ').map(n => n[0]).join('')}
            </div>
            <p className='text-secondary-text text-lg'>{patient.full_name}</p>
            <p className='text-white/40 text-sm'>{patient.patient_id}</p>
        </div>
        <h2 className='text-secondary-text/50 mb-6 text-lg font-medium'>Personal Information</h2>
        <div className='flex justify-between'>
            <p>Patient Name</p>
            <span>{patient.full_name}</span>
        </div>
        <div className='flex justify-between'>
            <p>Age</p>
            <span>{calculateAge(patient.date_of_birth)}</span>
        </div>
        <div className='flex justify-between'>
            <p>Date Of Birth</p>
            <span>{patient.date_of_birth}</span>
        </div>
        <div className='flex justify-between'>
            <p>Gender</p>
            <span>{patient.gender}</span>
        </div>
        <div className='flex justify-between'>
            <p>Address</p>
            <span>{patient.address}</span>
        </div>
        <div className='flex justify-between'>
            <p>Blood Group</p>
            <span>{patient.bloodGroup}</span>
        </div>
        <div className='flex justify-between'>
            <p>Mobile Number</p>
            <span>{patient.mobile}</span>
        </div>
        <div className='flex justify-between'>
            <p>Guardian</p>
            <span>{patient.guardian_name}</span>
        </div>
        <div className='flex justify-between'>
            <p>Guardian Mobile Number</p>
            <span>{patient.guardian_mobile_Number}</span>
        </div><div className='flex justify-between'>
            <p>Medical History</p>
            <span>{patient.medical_History}</span>
        </div>
        <div className='flex justify-center items-center gap-8 mt-8 p-4'>
             <button 
                className='bg-gradient-to-r from-white/50 to-[#b3e226] border hover:to-transparent hover:border-accent hover:text-secondary-text p-2 text-primary-bg cursor-pointer text-center flex gap-4'
                onClick={handleQRDownload}
            >Download QR Code</button>
        </div>
    </div>
  )
}
