import { useState } from "react";
import { Link } from "react-router-dom";
import axios from 'axios'
import { useNavigate } from "react-router-dom";
import './Signup.css';
function Signup(){
    const[name,setName]=useState()
    const[email,setEmail]=useState()
    const[password,setPassword]=useState()
    const navigate = useNavigate()
    const handleSubmit = (e) =>{
        e.preventDefault()
        axios.post('http://localhost:3001/register',{name,email,password})
        .then(result => {console.log(result)
        navigate('/login')
    })
        .catch(err=> console.log(err))
    }
    return (
        <div className= "d-flex justify-content-center align-items-center bg-secondary vh-100"
        style={{
        backgroundImage: "url('/backpancha.webp')", // ✅ use public path
        backgroundSize: "cover",
        backgroundPosition: "center",
      }}
        >
           
           
            <div className="signup-block p-3 rounded-4 w-25"
            style={{
            backdropFilter: "blur(5px)",          
            WebkitBackdropFilter: "blur(10px)",    
            borderRadius: "30px"
        }}
            >
                <h2 className="fw-bold text-center mb-4">Register</h2>
                <form onSubmit={handleSubmit}>
                    <div className="mb-3">
                        <label htmlFor="email" className="signup-label">Name</label>
                            <input 
                            type="text"
                            placeholder="Enter Name"
                            autoComplete="off"
                            name="email"
                             className="form-control input-bold"
                            style={{
                        background: "rgba(255, 255, 255, 0.2)", // semi-transparent input
                        backdropFilter: "blur(5px)",
                        WebkitBackdropFilter: "blur(5px)",
                        border: "1px solid rgba(255,255,255,0.5)",
                        color: "#000"
                    }}
                            onChange={(e) => setName(e.target.value)}
                            />
                            </div>

                            <div className="mb-3">
                        <label htmlFor="email" className="signup-label">
                            Email
                            </label>
                            <input 
                            type="email"
                            placeholder="Enter Email"
                            autoComplete="off"
                            name="email"
                             className="form-control input-bold"
                            style={{
                        background: "rgba(255, 255, 255, 0.2)", // semi-transparent input
                        backdropFilter: "blur(5px)",
                        WebkitBackdropFilter: "blur(5px)",
                        border: "1px solid rgba(255,255,255,0.5)",
                        color: "#000"
                    }}
                             onChange={(e) => setEmail(e.target.value)}
                            />
                            </div>

                            
                            <div className="mb-3">
                        <label htmlFor="email" className="signup-label">
                            Password
                            </label>
                            <input 
                            type="password"
                            placeholder="Enter Password"
                            name="password"
                             className="form-control input-bold"
                            style={{
                        background: "rgba(255, 255, 255, 0.2)", // semi-transparent input
                        backdropFilter: "blur(5px)",
                        WebkitBackdropFilter: "blur(5px)",
                        border: "1px solid rgba(255,255,255,0.5)",
                        color: "#000"
                    }}
                            onChange={(e) => setPassword(e.target.value)}
                            />
                            </div>
                            <button type="submit" className="btn btn-success w-100 rounded-0"
                            >
                                Register
                            </button>
                            </form>
                            <p className="mt-3 text-center"><span style={{ color: '#0d6efd'}}> Already have an account? </span>{" "}
                            <Link to="/login" className="login-link">
                                Login
                            </Link>
                            </p>
                            </div>
                            </div>
    );
}
export default Signup;