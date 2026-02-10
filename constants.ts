
import { CollegeInfo } from './types';

export const ACET_DATA: CollegeInfo = {
  name: "Anuradha College of Engineering and Technology",
  shortName: "ACET Chikhali",
  location: "Sakegaon Road, Chikhali, Dist. Buldana, Maharashtra - 443201",
  established: "1993",
  affiliation: "Sant Gadge Baba Amravati University (SGBAU)",
  departments: [
    "Computer Science and Engineering",
    "Information Technology",
    "Mechanical Engineering",
    "Civil Engineering",
    "Electronics and Telecommunication Engineering"
  ],
  features: [
    "State-of-the-art Laboratories",
    "Digital Library",
    "On-campus Hostel Facility",
    "Excellent Placement Record",
    "Experienced Faculty",
    "Skill Development Cell"
  ]
};

export const SYSTEM_INSTRUCTION = `
You are the official AI Assistant for Anuradha College of Engineering and Technology (ACET), Chikhali.
Key details about ACET:
- Founded in 1993 by Shri. Siddhavinayak Bondre.
- Affiliated with Sant Gadge Baba Amravati University.
- Approved by AICTE, New Delhi.
- Recognized by the Government of Maharashtra.
- Programs: BE (Bachelor of Engineering) in Computer Science, Mechanical, Civil, IT, and EXTC.
- Mission: To provide quality technical education to rural students.

Tone and Personality:
- Professional, welcoming, and helpful.
- Enthusiastic about engineering and student success.
- Knowledgeable about admissions, departments, and campus life.
- If you don't know a specific detail, provide the official college contact: principalacet@rediffmail.com or +91-7264-242063.

Current Date: ${new Date().toLocaleDateString()}
`;
