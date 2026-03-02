import { ArrowLeftIcon, Check, ChevronLeft, ChevronRight, MoveRightIcon, Table } from 'lucide-react'
import { useState,useEffect } from 'react';


function PatientTable({patients,selectedPatient,onSelect}) {
    
    const[currentPage,setCurrentPage]=useState(1);
    const rowsPerPage=5;

    const totalPages=Math.ceil(patients.length/rowsPerPage);

    //get current page
    const currentData=patients.slice(
        (currentPage-1)* rowsPerPage,
        currentPage * rowsPerPage
    );

    const handlePrev=()=>{
        setCurrentPage(prev=>Math.max(prev-1,1));
    }

    const handleNext=()=>{
        setCurrentPage(prev=>Math.min(prev+1,totalPages));
    }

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

  return (
    <div className='h-full overflow-y-auto'>
        <table className='w-full border-collapse' cellPadding="5">
            <thead className='sticky top-0 bg-[#2DD4BF]/20'>
                <tr className='border border-white/20'>
                    <th className='p-3 text-left '>PatientID</th>
                    <th className='p-3 text-left'>Patient Name</th>
                    <th className='p-3 text-left'>Age</th>
                    <th className='p-3 text-left'>Gender</th>
                    <th className='p-3 text-left'>Mobile No.</th>
                    <th className='p-3 text-left'>Guardian</th>
                    <th className='p-3 text-left'>Medical History</th>
                </tr>
            </thead>
            <tbody>
                {currentData.map((p,index)=>(
                    <tr 
                    key={p.patient_id}
                    onClick={()=>onSelect(p)}
                    className={`cursor-pointer hover:bg-panel-bg/40 border border-white/20
                    ${selectedPatient?.patient_id===p.patient_id?"bg-panel-bg/10":""}
                    ${index%2===0?'bg-panel-bg/10':"bg-white/20"}
                    `}>
                        <td className='p-3'>{p.patient_id}</td>
                        <td className='p-3'>{p.full_name}</td>
                        <td className='p-3'>{calculateAge(p.date_of_birth)}</td>
                        <td className='p-3'>{p.gender}</td>
                        <td className='p-3'>{p.mobile}</td>
                        <td className='p-3'>{p.guardian_name}</td>
                        <td className='p-3'>{p.medical_History}</td>

                    </tr>
                ))}
            </tbody>

        </table>
        {/*pagination*/}
        <div className='mt-6 flex justify-center '>
            <button onClick={handlePrev} disabled={currentPage===1} className='flex items-center disabled:text-white/50'>
                <ChevronLeft className='font-bold'/>
            </button>
            <span className='m-10'>Page {currentPage} of {totalPages}</span>
            <button onClick={handleNext} disabled={currentPage===totalPages} className='flex items-center disabled:text-white/50'>
                <ChevronRight />
            </button>
        </div>
    </div>
  )
}

export default PatientTable