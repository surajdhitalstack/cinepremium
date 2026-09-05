import React from 'react';
import { Film, Shield, Phone, Mail, MapPin, Heart } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="w-full bg-black text-white border-t-4 border-black mt-8" id="site-footer">
      {/* Top Banner Notice */}
      <div className="bg-[#FFE600] text-black py-2 px-6 border-b-2 border-black font-mono text-xs font-black uppercase text-center tracking-wider">
        ★ CINEPREMIUM NEPAL • HIGH PERFORMANCE 4K LASER MULTIPLEX PLATFORM ★
      </div>

      <div className="max-w-7xl mx-auto px-6 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          
          {/* Brand Info */}
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <div className="bg-[#FFE600] text-black p-1.5 border-2 border-white">
                <Film className="h-5 w-5 stroke-[2.5px]" />
              </div>
              <span className="text-xl font-black tracking-tight text-white font-display">
                CINE<span className="text-[#FFE600]">PREMIUM</span>
              </span>
            </div>
            <p className="text-xs font-bold text-neutral-400 leading-relaxed">
              Nepal's premier luxury cinema multiplex chain featuring Dolby Atmos 3D audio, 4K RGB laser projection, and gourmet in-seat hospitality.
            </p>
          </div>

          {/* Rapid Navigation */}
          <div className="space-y-3 font-mono">
            <h4 className="text-xs font-black uppercase text-[#FFE600] tracking-wider border-b-2 border-white pb-1">
              MULTIPLEX LOCATIONS
            </h4>
            <ul className="space-y-1.5 text-xs font-bold text-neutral-300">
              <li>• Labim Mall, Lalitpur (IMAX)</li>
              <li>• Civil Mall, Sundhara (Atmos)</li>
              <li>• City Center, Kamalpokhari</li>
              <li>• Chhaya Center, Thamel</li>
              <li>• Pokhara Trade Mall, Pokhara</li>
            </ul>
          </div>

          {/* Legal & Standards */}
          <div className="space-y-3 font-mono">
            <h4 className="text-xs font-black uppercase text-[#FFE600] tracking-wider border-b-2 border-white pb-1">
              SECURITY & LICENSING
            </h4>
            <ul className="space-y-1.5 text-xs font-bold text-neutral-300">
              <li>• Nepal Film Board Certified</li>
              <li>• PCI-DSS 256-bit Gateways</li>
              <li>• 100% Tax Invoicing & VAT</li>
              <li>• eSewa & Khalti Verified Hub</li>
            </ul>
          </div>

          {/* Contact Helpline */}
          <div className="space-y-3 font-mono">
            <h4 className="text-xs font-black uppercase text-[#FFE600] tracking-wider border-b-2 border-white pb-1">
              BOX OFFICE HELPLINE
            </h4>
            <div className="space-y-2 text-xs font-bold text-neutral-300">
              <div className="flex items-center gap-2">
                <Phone className="h-4 w-4 text-[#FFE600]" />
                <span>9828942340</span>
              </div>
              <div className="flex items-center gap-2">
                <Phone className="h-4 w-4 text-[#FFE600]" />
                <span>+977-1-4269900</span>
              </div>
              <div className="flex items-center gap-2">
                <Mail className="h-4 w-4 text-[#FFE600]" />
                <span>support@cinepremium.com.np</span>
              </div>
              <div className="flex items-center gap-2">
                <MapPin className="h-4 w-4 text-[#FFE600]" />
                <span>Kathmandu, Nepal</span>
              </div>
            </div>
          </div>

        </div>

        {/* Bottom copyright line */}
        <div className="mt-12 pt-6 border-t-2 border-neutral-800 flex flex-col sm:flex-row items-center justify-between gap-4 font-mono text-[10px] font-bold text-neutral-400 uppercase">
          <div>
            © {new Date().getFullYear()} CINEPREMIUM NEPAL MULTIPLEX. ALL RIGHTS RESERVED.
          </div>
          <div className="flex items-center gap-2">
            <span className="bg-[#FFE600] text-black px-2 py-0.5 border border-white">
              DESIGNED BY SURAJ DHITAL
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
}
