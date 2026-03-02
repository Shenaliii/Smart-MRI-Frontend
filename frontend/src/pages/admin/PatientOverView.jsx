import React, { useState,useEffect } from 'react';
import {
  Brain,
  Users,
  Shield,
  Activity,
  TrendingUp,
  Cpu,
  Database,
  AlertTriangle,
  FileText,
  Stethoscope,
  User,
  ArrowRight,
  Search,
  SortAsc,
  ArrowLeft,
  RefreshCcw,
} from "lucide-react";
import { useAuth } from '../../contexts/AuthContext';
import { useNavigate } from 'react-router-dom';
import { patientAPI } from '../../services/api';
import PatientDetails from '../../components/patient/PatientDetails';
import PatientTable from '../../components/patient/patientTable';
import FadeLoader from "react-spinners/FadeLoader";
import toast from 'react-hot-toast';

export default function PatientAdminOverView() {

  const{user,logout}=useAuth();
  const navigate=useNavigate();
  const[patients,setPatient]=useState([]);
  const[isLoading,setIsLoading]=useState(true);
  const[genderCount,setGenderCount]=useState([]);
  const[tableLoading,setTableLoading]=useState(true);
  const[selectedPatient,setSelectedPatient]=useState("");
  const[isDetailsLoad,setDetailsLoad]=useState(false);
  const[searchValue,setSeachValue]=useState('');
  const[searchLoading,setSearchLoading]=useState(false);
  const[dispalyPatients,setDisplayPatients]=useState([]);   

  useEffect(() => {
    loadPatient();
    
  }, []);

  useEffect(() => {
    if (patients.length > 0) {
        CalculateGenderCount();
    }
    setDisplayPatients(patients);
  }, [patients]);

  const loadPatient=async()=>{
    try{
        setIsLoading(true);
        setTableLoading(true);
        const response=await patientAPI.getAllPatient();
        setPatient(response);
        console.log("Patient Profiles loaded");
        console.log(response);
        
    }catch(err){
        console.log("Error occured when laoding patients",err);
    }finally{
        setIsLoading(false);
        setTableLoading(false);
    }
  }

  const getPatientsStats=(countOpt)=>{
    switch(countOpt){
        case "today":{
            const day=new Date().toLocaleDateString('en-CA');

            return patients.filter(p=>{
                const creatAt=new Date(p.created_at).toLocaleDateString('en-CA');
                return creatAt===day;
            }).length;
        }
        case "Female":{
            return patients.filter(p=>
                p.gender=="Female"||p.gender=="female"||p.gender=="FEMALE"
            ).length;
        }
        case "Male":{
            return patients.filter(p=>
                p.gender=="Male"|| p.gender=="male"||p.gender=="MALE"
            ).length;
        }
        case "tumor":{
            return patients.filter(p=>
                p.medical_History=="tumorDetected"
            ).length;
        }
        default:
            return patients.length;
    }
  }

  const CalculateGenderCount=()=>{
    const monthNames=["January","February","March","April","May","June","July","August","September","October","November","December"];

    const data=monthNames.map(month=>({
        month,
        female:0,
        male:0
    }))

    patients.forEach(p => {

        const monthIndex=new Date(p.created_at).getMonth();
        const gen=p.gender.toLowerCase();

        if(gen==="male"){
            data[monthIndex].male++;
        }
        if(gen==="female"){
            data[monthIndex].female++;
        }
        
    });

    setGenderCount(data);
  }

  const handleSortedData=()=>{
    const sorted=[...dispalyPatients].sort((a,b)=>{
        const nameA=(a.full_name || '').toLowerCase();
        const nameB=(b.full_name || '').toLowerCase();

        return nameA.localeCompare(nameB);
    });
    setDisplayPatients(sorted);
  }

  const isCheckMobile=(value)=>/^[0-9]{9,12}$/.test(value);

  const handleSearch=async()=>{
        const inputValue=searchValue.trim();

        if(!inputValue){
            toast.error('Please Enter Patient ID or Mobille Number');
            return;
        }

        try{
            setSearchLoading(true);

            let response;

            if(isCheckMobile(inputValue)){
                response=await patientAPI.getPatientByMobile(inputValue);
            }else{
                response=await patientAPI.getPatientByID(inputValue);
            }
            setSelectedPatient(response);
            setSeachValue('');

            console.log('patient : ',response);
        }catch(error){
            toast.error('Patient not found',error);
        }finally{
            setSearchLoading(false);
        }
    }
  const navigateToDoctors=()=>{
    navigate("/admin/doctors");
  };

   if(isLoading){
        return(
            <div className='min-h-screen bg-primary-bg flex items-center justify-center'>
                <div className='text-center'>
                    <div className='w-16 h-16 border-4 border-accent border-t-transparent rounded-full animate-spin mxx-auto mb-4'></div>
                    <p className='text-secondary-text'>Loading patients...</p>
                </div>
            </div>
        )
    }

  return (
    <div className="min-h-screen bg-[#050726]">
     {/* Top Navigation */}
      <nav className="bg-[#1F3C88]/50 backdrop-blur-xl border-b border-white/10 px-6 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-8">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-gradient-to-br from-[#1E90FF] to-[#2DD4BF] rounded-lg">
                <FileText className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-xl font-bold bg-gradient-to-r from-white to-[#CBD5E1] bg-clip-text text-transparent">
                  SmartMRI Reports
                </h1>
                <p className="text-xs text-[#CBD5E1]">
                  All Generated Reports
                </p>
              </div>
            </div>

            <div className="hidden md:flex items-center gap-6">
              <button
                onClick={() => navigate("/admin/dashboard")}
                className="flex items-center gap-2 text-[#CBD5E1] hover:text-white transition-colors"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Back to Dashboard</span>
              </button>
            </div>
          </div>
        </div>
      </nav>

      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-6">
            <div>
              <h1 className="text-3xl m-8 font-bold text-white mb-2">
                Manage Patients
              </h1>
              
            </div>
            
            <div className="flex items-center gap-3 m-8">
              {/* <button
                onClick={handleExport}
                className="px-4 py-2 bg-white/5 hover:bg-white/10 text-white rounded-lg transition-colors flex items-center gap-2"
              >
                <Download className="w-4 h-4" />
                Export
              </button> */}
              <button
                onClick={loadPatient}
                className="px-4 py-2 bg-gradient-to-r from-[#1E90FF] to-[#2DD4BF] text-white rounded-lg hover:shadow-lg hover:shadow-[#1E90FF]/20 transition-all flex items-center gap-2"
              >
                <RefreshCcw className="w-4 h-4" />
                Refresh
              </button>
            </div>
          </div>
        <div className='mt-12 m-16 grid grid-cols-2 lg:grid-cols-5 ml-10 gap-8'>
            <div className='flex flex-col items-center bg-gradient-to-b from-[#1E90FF]/30 to-transparent p-4 hover:from-[#1E90FF]/80 rounded-xl border border-[#1E90FF]/90 transition-all'>
                <p className='mb-4 text-secondary-text'>Total Patients</p>
                <p className='mb-2 text-white/50'>{getPatientsStats("tot")}</p>
            </div>
            <div className='flex flex-col items-center bg-gradient-to-b from-[#1E90FF]/30 to-transparent p-4 hover:from-[#1E90FF]/80 rounded-xl border border-[#1E90FF]/90 transition-all'>
                <p className='mb-4 text-secondary-text'>New Today</p>
                <p className='mb-2 text-white/50'>{getPatientsStats("today")}</p>
            </div>
            <div className='flex flex-col items-center justify-center bg-gradient-to-b from-[#1E90FF]/30 to-transparent p-2 hover:from-[#1E90FF]/80 rounded-xl border border-[#1E90FF]/90 transition-all'>
                <p className='mb-4 text-secondary-text'>High Risk Patients</p>
                <p className='mb-2 text-white/50'>{getPatientsStats("tumor")}</p>
            </div>
            <div className='flex flex-col items-center bg-gradient-to-b from-[#1E90FF]/30 to-transparent p-4 hover:from-[#1E90FF]/80 rounded-xl border border-[#1E90FF]/90 transition-all'>
                <p className='mb-4 text-secondary-text'>Female Patients</p>
                <p className='mb-2 text-white/50'>{getPatientsStats("Female")}</p>
            </div>
            <div className='flex flex-col items-center bg-gradient-to-b from-[#1E90FF]/30 to-transparent p-4 hover:from-[#1E90FF]/80 rounded-xl border border-[#1E90FF]/90 transition-all'>
                <p className='mb-4 text-secondary-text'>Male Patients</p>
                <p className='mb-2 text-white/50'>{getPatientsStats("Male")}</p>
            </div>
            
        </div>
        <div>
             <div className='flex m-10 mr-16'>
                
                <div className={`transition-all duration-300 bg-panel-bg/40 ${selectedPatient || isDetailsLoad?"w-1/2 border-r":"w-full"}`}>
                    {tableLoading?(
                        <FadeLoader text="Loading patients..." />
                    ):(
                        <>
                        <div className='flex justify-center items-center m-4 gap-2'>
                            
                            <div className='relative mb-4 mt-4'>
                                <Search className='absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-secondary-text'/>
                                <input 
                                type='text'
                                name='patientId'
                                value={searchValue}
                                onChange={(e)=>setSeachValue(e.target.value)}
                                placeholder='Search Patient By ID or Mobile...'
                                className='pl-8 pr-4 py-2 bg-white/5 border border-white/10 rounded-xl text-sm  focus:outline-none focus:ring-1 focus:ring-accent'
                                />

                                <button
                                onClick={handleSearch}
                                disabled={searchLoading}
                                className='px-6 py-1.5 ml-2 bg-gradient-to-r from-accent to-[#b3e226] text-primary-bg font-semibold rounded-xl hover:shadow-lg hover:shadow-accent/20 transition-all transform hover:-translate-y-0.5 ' >
                                    {searchLoading?'Searching':'Search'}
                                </button>
                            </div>
                            <div className='flex justify-center items-center px-6 py-1.5 ml-2 bg-[#b3e226] text-primary-bg font-semibold rounded-lg hover:shadow-lg hover:shadow-accent/20 transition-all transform hover:-translate-y-0.5 '>
                                <SortAsc/>
                                <button onClick={handleSortedData}> Sort By A-Z</button>
                            </div>
                            
                        </div>
                        <PatientTable
                            patients={dispalyPatients}
                            selectedPatient={selectedPatient}
                            onSelect={setSelectedPatient}
                        />
                        </>
                    )}
                </div>
                {selectedPatient && (
                    <div className='w-1/2 pl-4'>
                        <PatientDetails
                            patient={selectedPatient}
                            onClose={()=>setSelectedPatient(null)}/>
                    </div>
                )}
               
            </div>
        </div>
    </div>
  )
}
