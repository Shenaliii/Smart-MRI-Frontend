import React, { useState,useEffect} from 'react'
import { useAuth } from '../../contexts/AuthContext'
import { doctorAPI, patientAPI } from '../../services/api';
import toast from 'react-hot-toast';
import { Activity, BarChart3, Brain, FileText, Plus, QrCode, Search, Users } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import PatientTable from '../../components/patient/patientTable';
import FadeLoader from "react-spinners/FadeLoader";
import PatientDetails from '../../components/patient/PatientDetails';
import PatientRegistrationForm from '../../components/patient/PatientRegistry';
import PatientQRScan from '../../components/patient/PatientQRScan';
import PatienQRReader from '../../components/patient/PatienQRReader';


export default function PatientOverview() {
    const navigate=useNavigate();
    const{user,logout}=useAuth();
    const[profile,setProfile]=useState(null);
    const[loading,setLoading]=useState(true);
    const[tableLoading,setTableLoading]=useState(true);
    const[selectedPatient,setSelectedPatient]=useState(null);
    const[isDetailsLoad,setDetailsLoad]=useState(false);
    const[patient,setPatient]=useState([]);
    const[showForm,setShowForm]=useState(false);
    const[searchValue,setSeachValue]=useState('');
    const[searchLoading,setSearchLoading]=useState(false);
    const[showQRScanner,setShowQRScanner]=useState(false);
    const [qrScanLoading, setQrScanLoading] = useState(false);

    useEffect(() => {
        loadDoctorProfile();
        loadPatient();
    }, []);

    const loadDoctorProfile=async()=>{
        try{
            setLoading(true);
            const response=await doctorAPI.getProfile();
            console.log("profile load");

            //handle response
            if(response){
                setProfile(response);
            }
        }catch(error){
            console.log("Error Loading Profile",error);
            toast.error("Failed to Load Profile");
        }finally{
            setLoading(false);
        }
    }

    //function for patient
    const loadPatient=async()=>{
        try{
            setTableLoading(true);
            const response=await patientAPI.getAllPatient();
            setPatient(response.data);
            console.log("profile load");
            setPatient(response.data || response);
        }catch(error){
            console.log("Error",error);
        }finally{
            setTableLoading(false);
        }
    }

    const handleNewPatient=async()=>{
        await loadPatient();
        
    }
    const getDoctorName=()=>{
        if(profile?.doctor_name){
            return profile.doctor_name;
        }
        if(user?.doctor_name){
            return user.doctor_name;
        }
        if(user?.username){
            return user.username;
        }
    }

    const getSpecialization=()=>{
        if(profile?.specialization){
            return profile.specialization;
        }
        if(user?.specialization){
            return user.specialization;
        }
        return "Neuroogist";
    };

    //mock data
    /*const recentPatients = [
    {
      patient_id: 1,
      name: "Robert Chen",
      age: 42,
      bloodGroup:"A+",
      Gender:"Male",
      mobile:"07114900271",
      guardian:"Andrew",
      scanDate: "2025-12-24",
      status: "completed",
      medical_History: "no-tumorDetected",
      CreatedAt:"2026-01-01",
    },
    {
      patient_id: 2,
      name: "Sarah Miller",
      age: 58,
      bloodGroup:"A+",
      Gender:"Male",
      mobile:"07114900271",
      guardian:"Andrew",
      scanDate: "2025-12-23",
      status: "pending",
      medical_History: "no-tumorDetected",
      CreatedAt:"2026-01-09",
    },
    {
      patient_id: 3,
      name: "James Wilson",
      age: 65,
      bloodGroup:"A+",
      Gender:"Male",
      mobile:"07114900271",
      guardian:"Andrew",
      scanDate: "2025-12-22",
      status: "completed",
      medical_History: "tumorDetected",
      CreatedAt:"2026-01-09",
    },
    {
      patient_id: 4,
      name: "Emma Davis",
      age: 37,
      bloodGroup:"A+",
      Gender:"Male",
      mobile:"07114900271",
      guardian:"Andrew",
      scanDate: "2025-12-21",
      status: "analyzing",
      medical_History: "no-tumorDetected",
      CreatedAt:"2026-01-09",
    },
    ];*/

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

    const getPatientCount=(countOpt)=>{
        switch(countOpt){
            
            case "today":{
                const day=new Date().toLocaleDateString('en-CA');
                
                return patient.filter(p=>{
                    const createAt=new Date(p.created_at).toLocaleDateString('en-CA');
                    return createAt===day;
                }).length;
            }
            case "tumor":{
                return patient.filter(patient=>
                    patient.medical_History=="tumorDetected"
                ).length;
            }
            case "noTumor":{
                return patient.filter(patient=>
                    patient.medical_History=="no-tumorDetected"
                ).length;
            }
            default:
                return patient.length;
        }
    }

    const handleRegisterPatient=()=>{
        setShowForm(true);
    }

    const handleCloseForm=()=>{
        setShowForm(false);
    }

    //scan qr 
   
    const handleQRScan = async (patientId) => {
        try {
            console.log('QR scanned patient ID:', patientId);
            setQrScanLoading(true);

            const response = await patientAPI.getPatientByID(patientId);

            if (!response) {
            toast.error('Patient not found');
            return;
            }

            setSelectedPatient(response);
            toast.success(`Patient ${response.name || ''} loaded`);
        } catch (error) {
            console.error('QR Scan fetch error:', error);
            toast.error('Failed to fetch patient details');
        } finally {
            setQrScanLoading(false);
            setShowQRScanner(false); // ✅ CLOSE AFTER SUCCESS/FAIL
        }
        };



    if(loading){
        return(
            <div className='min-h-screen bg-primary-bg flex items-center justify-center'>
                <div className='text-center'>
                    <div className='w-16 h-16 border-4 border-accent border-t-transparent rounded-full animate-spin mxx-auto mb-4'></div>
                    <p className='text-secondary-text'>Loading patients...</p>
                </div>
            </div>
        )
    }

    return(
        <>
        <div className='min-h-screen bg-primary-bg'>
            {/*top navigation*/}
            <nav className='bg-panel-bg/50 backdrop-blur-xl border-b border-white/10 px-6 py-4'>
                <div className='flex items-center justify-between'>
                    <div className='flex items-center gap-8'>
                        <div className='flex items-center gap-3'>
                            <div className='p-2 bg-gradient-to-br from-[#1E90FF] to-[#2DD4BF] rounded-lg'>
                                <Brain className='w-6 h-6 text-white'/>
                            </div>
                            <div >
                                <h1 className='text-xl font-bold bg-gradient-to-r from-white to-secondary-text bg-clip-text text-transparent'>
                                    SmartMRI Doctor Portal
                                </h1>
                                <p className='text-xs text-secondary-text'>
                                    Advanced Brain Analysis System
                                </p>
                            </div>
                        </div>
                        {/*navigation tabs*/}
                        <div className='hidden md:flex items-center gap-6'>
                            <button 
                                onClick={()=>navigate('/doctor/dashboard')}
                                className='flex items-center gap-2 text-secondary-text cursor-pointer hover:text-white transition-colors'
                            >
                                <Activity className='w-4 h-4 '/>
                                <span>Dashboard</span>

                            </button>
                            <button 
                                onClick={()=>navigate('/doctor/dashboard/patient')}
                                className='flex items-center gap-2 text-accent cursor-pointer hover:text-accent/80 transition-colors'
                            >
                                <Users className='w-4 h-4'/>
                                <span className='font-medium'>Patients</span>
                            </button>
                            <button 
                                onClick={()=>navigate('/doctor/reports')}
                                className='flex items-center gap-2 text-secondary-text cursor-pointer hover:text-white transition-colors'
                            >
                                <FileText className='w-4 h-4 '/>
                                <span>Reports</span>

                            </button>
                            {/* <button 
                                onClick={()=>navigate('/doctor/analytics')}
                                className='flex items-center gap-2 text-secondary-text cursor-pointer hover:text-white transition-colors'
                            >
                                <BarChart3 className='w-4 h-4 '/>
                                <span>Analytics</span>
                            </button> */}
                        </div>
                    </div>

                    <div className='flex items-center gap-4'>
                        <div className='relative'>
                            <div className='absolute -inset-1 bg-gradient-to-r from-accent to to-transparent rounded-full blur opacity-20'></div>
                            <div className='relative flex items-center gap-3 bg-panel-bg/80 backdrop-blur-sm px-4 py-2 rounded-full border border-white/10'>
                                <div className='w-8 h-8 bg-gradient-to-br from-[#1E90FF] to-[#2DD4BF] rounded-full flex items-center justify-center'>
                                    <span className='font-bold text-sm'>
                                        {getDoctorName()[4] || "D"}
                                    </span>
                                </div>
                                <div>
                                    <p className='text-sm font-medium'>{getDoctorName()}</p>
                                    <p className='text-sm text-secondary-text'>{getSpecialization()}</p>
                                </div>
                                <button 
                                    onClick={logout}
                                    className='ml-4 px-4 py-1.5 bg-white/5 hover:bg-white/10 text-sm rounded-lg transition-colors'
                                >
                                    Logout
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            </nav>

            <div className='py-4 px-8 m-8 grid grid-cols-1 md:grid-cols-3  gap-10 mb-6'>
                <div className='backdrop-blur-sm text-secondary-text bg-panel-bg/40 rounded-2xl border border-white/10 hover:border-accent/30 transition-all md:col-span-1'>
                    <div className='flex items-center justify-start gap-2 mt-8 pl-4 '>
                        <div className='p-3'>
                        <Search className='w-6 h-6 text-secondary-text'/>
                        </div>
                    
                        <span className='font-bold text-xl text-secondary-text'>Quick Patient Lookup</span>
                    </div>
                    <div className='mt-6 flex flex-col items-center justify-around'>
                        <div className='relative mb-4'>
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
                        <div className='flex items-center w-1/2 mb-4'>
                            <div className='flex-grow border-t border-white/10'></div>
                            <span className='mx-2 text-l text-gray-500'>or</span>
                            <div className='flex-grow border-t border-white/10'></div>
                          
                        </div>
                        <div className='w-full mb-10 flex justify-center items-center gap-6'>
                            <button 
                                onClick={()=>setShowQRScanner(true)}
                                disabled={qrScanLoading}
                                className='w-9/12 py-1 p-12 pr-4 bg-gradient-to-r from-accent to-[#b3e226] rounded-xl ml-2 font-semibold text-primary-bg hover:shadow hover:shadow-accent/20 transition-all transform hover:-translate-y-0.5 text-center flex items-center justify-center gap-3'>
                                
                                {qrScanLoading?(
                                    <>
                                        <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                                        Scanning...
                                    </>
                                ):(
                                    <>
                                        <QrCode className='w-6 h-6 text-primary-bg text-center'/>
                                        Scan QR Code
                                    </>
                                )}
                                
                                
                            </button>
                            
                        </div>
                        
                    </div>

                </div>
                
                   <div className='backdrop-blur-sm text-secondary-text bg-panel-bg/40 rounded-2xl border border-white/10 hover:border-accent/30 transition-all md:col-span-2'>
                    <div className='flex items-center justify-start gap-2 mt-8 pl-4 '>
                        <div className='p-3'>
                        <BarChart3 className='w-6 h-6 text-secondary-text'/>
                        </div>
                    
                        <span className='font-bold text-xl text-secondary-text'>Todays' Overview</span>
                    </div>
                    {/*static card*/}
                    <div className='m-4 pl-4 grid grid-cols-1 md:grid-cols-4 gap-4 mt-8'>
                        <div className='w-full h-xl flex flex-col items-center bg-gradient-to-r from-[#1E90FF]/10 to-transparent  p-4 hover:from-[#1E90FF]/20 rounded-xl border-[#1E90FF]/30 transition-all'>
                            <p className='m-2 text-lg font-medium text-secondary-text'>{getPatientCount("tumar")}</p>
                            <p className='mb-2 text-sm font-medium text-secondary-text'>Total Patients</p>
                               
                        </div>
                        <div className='w-full h-xl flex flex-col items-center bg-gradient-to-r from-[#F3B6C6]/10 to-transparent  p-4 hover:from-[#F3B6C6]/20 rounded-xl border-[#F3B6C6]/30 transition-all'>
                            <p className='m-2 text-lg font-medium text-secondary-text'>{getPatientCount("today")}</p>
                            <p className='mb-2 text-sm font-medium text-secondary-text'>New Today</p>
                               
                        </div>
                        <div className='w-full h-xl flex flex-col items-center bg-gradient-to-r from-[#2DD4BF]/10 to-transparent  p-4 hover:from-[#2DD4BF]/20 rounded-xl border-[#2DD4BF]/30 transition-all'>
                            <p className='m-2 text-lg font-medium text-secondary-text'>{getPatientCount("tumor")}</p>
                            <p className='mb-2 text-sm font-medium text-secondary-text'>High-Risk Patients</p>
                               
                        </div>
                        <div className='w-full h-xl flex flex-col items-center bg-gradient-to-r from-accent/10 to-transparent  p-4 hover:from-accent/20 rounded-xl border-accent/30 transition-all'>
                            <p className='m-2 text-lg font-medium text-secondary-text'>{getPatientCount("noTumor")}</p>
                            <p className='mb-2 text-sm font-medium text-secondary-text'>Tumor-Free Patients</p>
                               
                        </div>


                    </div>
                </div>
                
                
            </div>
            <div className='flex m-16'>
                
                <div className={`transition-all duration-300 bg-panel-bg/40 ${selectedPatient || isDetailsLoad?"w-1/2 border-r":"w-full"}`}>
                    {tableLoading?(
                        <FadeLoader text="Loading patients..." />
                    ):(
                        <>
                        <div className='flex justify-between items-center m-4 '>
                            <p className='text-xl font-medium text-secondary-text'>Patient Registry</p>
                            <button className='cursor-pointer bg-gradient-to-r from-accent to-[#b3e226] text-sm p-2  rounded-xl ml-2 font-semibold text-primary-bg hover:shadow hover:shadow-accent/20 transition-all transform hover:-translate-y-0.5 text-center flex items-center justify-center gap-2'
                            onClick={handleRegisterPatient}><Plus/> Add Patient</button>
                        </div>
                        <PatientTable
                            patients={patient}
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
        {showForm &&(
              <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
                <div className="relative w-full max-w-6xl max-h-[90vh] overflow-y-auto rounded-2xl">
                    <button
                        onClick={handleCloseForm}
                        className="absolute top-4 right-4 z-10 w-8 h-8 bg-white/90 rounded-full flex items-center justify-center hover:bg-white transition-all shadow-lg"
                    >
                        ✕
                    </button>
                    <PatientRegistrationForm 
                    onClose={handleCloseForm}
                    onPatientAdded={handleNewPatient} />
                </div>
            </div>  
            )}

            {/*call Sacnner*/}
            {showQRScanner &&(
                <PatientQRScan onClose={()=>{
                    setShowQRScanner(false);
                    setQrScanLoading(false);
                }}
                onScan={handleQRScan}/>
            )}
        </>
    )
}
