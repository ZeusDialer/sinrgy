
"use client";
import React from "react";

interface PhoneContractProps {
  clientName: string;
  clientDni: string;
  clientEmail: string;
  cedenteName: string;
  cedenteCif: string;
  numeroCedido: string;
  fechaInicio: string;
  fechaFin: string;
  localidad: string;
  fechaFirma: string;
}

export function PhoneContract({ 
    clientName, 
    clientDni,
    clientEmail,
    cedenteName,
    cedenteCif,
    numeroCedido,
    fechaInicio,
    fechaFin,
    localidad,
    fechaFirma
}: PhoneContractProps) {
  return (
    <div className="w-[800px] bg-white rounded-lg border p-8 font-serif text-sm text-gray-800">
        <h1 className="text-xl font-bold text-center mb-6">Contrato de Cesión Temporal de Troncal y Numeración Telefónica</h1>
        
        <h2 className="font-bold mt-4 mb-2">Partes contratantes</h2>
        <p>
            De una parte, {cedenteName} (Identificada: Jetgalactic con CIF: {cedenteCif}) (en adelante «Cedente»), con domicilio en [dirección social] y CIF [número], que otorga la presente cesión.
            De otra parte, Don {clientName} (DNI {clientDni}), en calidad de representante legal de la empresa {clientName} (en adelante «Cesionario»).
            Ambas partes se reconocen capacidad jurídica y acuerdan someterse a lo convenido en este documento.
        </p>

        <h2 className="font-bold mt-4 mb-2">Objeto</h2>
        <p>
            El Cedente concede al Cesionario, de forma temporal y gratuita, el uso exclusivo del troncal de llamadas identificado con el número de salida {numeroCedido}, con la única finalidad de realizar pruebas del programa emisor de llamadas del Cesionario. El Cesionario utilizará dicho troncal exclusivamente para este fin, quedando expresamente prohibido cualquier otro uso distinto al objeto pactado.
        </p>

        <h2 className="font-bold mt-4 mb-2">Duración</h2>
        <p>
            La presente cesión tendrá vigencia desde el {fechaInicio} hasta el {fechaFin}, ambos inclusive, salvo prórroga o resolución anticipada por incumplimiento de las obligaciones aquí establecidas. Finalizado el plazo, el Cesionario cesará de inmediato todo uso del troncal y devolverá cualquier credencial o dispositivo proporcionado por el Cedente.
        </p>

        <h2 className="font-bold mt-4 mb-2">Obligaciones del Cesionario</h2>
        <ul className="list-disc pl-6 space-y-1">
            <li>Efectuar únicamente llamadas legítimas, legales y autorizadas, contando en todo momento con el consentimiento expreso y previo de los destinatarios, conforme exige la Ley 11/2022, de 28 de junio, General de Telecomunicaciones (artículo 66.1.b) y el RGPD.</li>
            <li>No utilizar el troncal ni el sistema de ZeusDialer para fines ilícitos o contrarios a la legislación aplicable (por ejemplo, no realizar llamadas con contenido fraudulento, amenazante o vulneratorio de derechos).</li>
            <li>Disponer de la documentación que acredite el consentimiento comercial de los usuarios objeto de las llamadas, conservándola durante el plazo legalmente exigido y facilitándola a las autoridades competentes si fuese requerida.</li>
            <li>Cumplir con la normativa de protección de datos personales en todas las fases del tratamiento asociado a las llamadas (por ejemplo, datos recabados durante las conversaciones, listas de destinatarios, etc.).</li>
        </ul>
        
        <h2 className="font-bold mt-4 mb-2">Exención de Responsabilidad de ZeusDialer</h2>
        <p>
            ZeusDialer queda expresamente exonerado de toda responsabilidad civil, penal o administrativa derivada del uso que el Cesionario haga del troncal o del servicio asociado. El Cesionario responderá en todo caso de los daños, perjuicios o sanciones que resulten del uso indebido, de la vulneración de derechos de terceros o del incumplimiento legal en sus llamadas. Igualmente, el Cesionario exime a ZeusDialer de reclamaciones de terceros derivadas de la utilización del servicio cedido.
        </p>
        
        <h2 className="font-bold mt-4 mb-2">Protección de Datos Personales</h2>
        <p>
            Ambas partes se comprometen a cumplir con el Reglamento (UE) 2016/679 (RGPD) y la Ley Orgánica 3/2018, de 5 de diciembre (LOPDGDD). En particular:
             El Cesionario actuará como responsable del tratamiento de los datos personales que recoja y utilice en el contexto de las llamadas. Incorporará una cláusula informativa en sus comunicaciones, facilitando al titular de los datos la identidad del responsable, la finalidad del tratamiento, la base jurídica (consentimiento), los destinatarios de los datos, el plazo de conservación y los derechos que le asisten (acceso, rectificación, supresión, limitación, portabilidad y oposición), así como la posibilidad de presentar una reclamación ante la AEPD. 
            Sólo se recabarán los datos estrictamente necesarios para la finalidad indicada, y en ningún caso se comunicarán a terceros salvo obligación legal.
            Se adoptarán las medidas de seguridad técnicas y organizativas adecuadas para proteger los datos contra el acceso no autorizado, pérdida o alteración.
        </p>

        <h2 className="font-bold mt-4 mb-2">Responsabilidad Civil</h2>
        <p>
            El Cesionario responderá civilmente frente a ZeusDialer o a terceros por cualquier daño o perjuicio causado como consecuencia de su actividad con el troncal cedido. A tal fin, mantendrá indemne a ZeusDialer ante cualquier reclamación derivada de la utilización del servicio por parte del Cesionario. Las partes convienen que la responsabilidad del Cedente, en todo caso, se limitará al cumplimiento de las obligaciones expresamente asumidas en este contrato.
        </p>
        
        <h2 className="font-bold mt-4 mb-2">Conformidad, Firma y Copia Digital</h2>
        <p>
            En prueba de conformidad con lo acordado, ambas partes suscriben el presente documento, en {localidad}, a {fechaFirma}, en duplicado ejemplar. Cada parte conservará una copia. Asimismo, acuerdan que se escaneará y enviará copia digital del contrato por correo electrónico a las direcciones de contacto de cada parte, considerándose dicha transmisión como válida para todos los efectos legales.
        </p>

        <div className="mt-10 grid grid-cols-2 gap-8">
            <div>
                <p className="font-bold">ZeusDialer (Cedente)</p>
                <div className="h-16 border-b border-gray-400 mt-4"></div>
                <p>Firma: _______________________</p>
            </div>
            <div>
                <p className="font-bold">El Cesionario ({clientName})</p>
                <div className="h-16 border-b border-gray-400 mt-4"></div>
                <p>Firma: _______________________</p>
                <p>Fecha: //______</p>
            </div>
        </div>
        
        <div className="mt-8 text-xs">
            <p><strong>Contacto para envío de copia digital:</strong></p>
            <p>Cedente: [soporte@zeusdialer.com] | Cesionario: [{clientEmail}]</p>
        </div>
    </div>
  );
}
