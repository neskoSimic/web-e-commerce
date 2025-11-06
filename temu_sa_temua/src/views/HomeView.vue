<script setup lang="ts"></script>

<template>
  <section class="bg-black shadow-sm">
    <div class="container mx-auto flex flex-col md:flex-row items-center px-6 py-16">
      <div class="flex-1 text-center md:text-left">
        <h1 class="text-4xl md:text-5xl font-bold leading-tight text-white">
          Dobrodošli u <span class="text-blue-600">Temu sa Temua</span>
        </h1>
        <p class="mt-4 text-gray-600 text-lg">
          Najbolji proizvodi, savršene cijene — sve na jednom mjestu.
        </p>
        <div class="mt-6 flex justify-center md:justify-start gap-4">
          <RouterLink
            to="/products"
            class="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition"
          >
            Products
          </RouterLink>
          <RouterLink
            to="/register"
            class="border border-blue-600 text-blue-600 px-6 py-3 rounded-lg hover:bg-blue-50 transition"
          >
            Register
          </RouterLink>
        </div>
      </div>
      <div class="flex-1 mt-10 md:mt-0 flex justify-center">
        <img
          src="../assets/temuslikaa.jpg"
          alt="Shop banner"
          class="rounded-2xl shadow-md w-3/4 md:w-full"
        />
      </div>
    </div>
  </section>

  <section class="min-h-[100svh] bg-gradient-to-r from-black to-blue-900 py-16 min-[50vh]">
    <p class="max-w-3xl mx-auto px-6 text-white text-lg leading-relaxed">
      Ako su se i neki od nas do prije pola godine suzdržavali od online kupnje, pandemija ih je
      sigurno natjerala da zavire u web dućane. Video igre, bicikli, pretplate na streaming servise
      za glazbu i filmove, organski krumpir i jadranska riba… Sve se tražilo i tržilo, a u moru
      opcija online trgovanja i u nedostatku offline alternative, mnogo novopečenih online kupaca
      nasjelo je na neku od shema prijevare preko interneta. Valja zato ponoviti gradivo o najčešćim
      metodama prijevare na internetu, kao i predstaviti nove, bolje načine prevencije istih. Crni
      petak – ili bolje reći crna godina “Ovo je jače od Božića i Nove zajedno”, prokomentirala je
      naglas prodavačica u jednom zagrebačkom supermarketu dva dana prije lockdowna, nakon što je
      kupac u mojoj neposrednoj blizini uzeo zadnji svežanj banana s odjela voća i povrća. Skladišta
      offline trgovina praznila su se ubrzanim tempom, no predaha za trgovce nije bilo ni nakon
      lockdowna. Nekoliko prijatelja i poznanika s “druge strane” (web) trgovina potvrdilo mi je
      kako tijekom tog razdoblja nisu nimalo usporili. Štoviše, za mnoge online prodavače ovaj
      period bio je poput jednog dugog “crnog petka” ili božićne rasprodaje. Odjednom, ljudi koji su
      normalno kupovali stvari preko interneta, počeli su naručivati veće količine robe, ljudi koji
      su kupovali samo određene kategorije stvari preko interneta, počeli su naručivati robu svih
      vrsta, a ljudi koji nikada ništa nisu kupili online, počeli su po prvi puta kuckati brojeve
      kartica u online obrasce web trgovina. Logično, sa strelovitim rastom eCommercea, porastao je
      i broj prijevara, često na štetu online kupaca – početnika. Usto, internet prevaranti znatno
      su se izvještili od doba “nigerijskih prinčeva” te uz pomoć sofisticiran(ij)ih metoda sada
      mogu upecati povjerljive podatke i od tehnološko potkovanijih korisnika. Srećom, postoji
      nekoliko načina putem kojih možete utvrditi je li određena web trgovina sigurna za kupnju.
      Kako prepoznati sumnjivu web trgovinu? Jednostavno, isto kao sumnjivu web stranicu. 🙂 Sporo
      učitavanje, loš dizajn, loše napisani/prevedeni tekstovi, puno pop-up ekrana, koji vas
      preusmjeravaju da kliknete na drugu stranicu ili da instalirate određeni program odmah bi vam
      trebali dati do znanja da trebate napustiti web stranicu. Cilj prevarantskih web stranica je
      doći do vaših povjerljivih podataka, najčešće informacija o identitetu i bankovnom računu. U
      kontekstu web trgovine, pazite na sljedeće karakteristike: Pristup Ako koristite Google za
      pretraživanje, a on vam izbaci veliko crveno upozorenje da je web trgovina kompromitirana,
      ugrožena, nesigurna, odnosno opasna za otvaranje, poslušajte Google te se maknite sa stranice.
      Sigurnosni status web lokacije u Googleovoj tražilici možete provjeriti na ovoj stranici, a
      ovdje su objašnjene sve vrste upozorenja.
    </p>
  </section>
  <section
    class="min-h-[100svh] bg-gradient-to-r from-black to-blue-900 text-white py-16 min-[50vh] flex items-center"
  >
    <div class="container mx-auto text-center px-4">
      <h2 class="text-3xl font-bold mb-4">Zašto izabrati Temu sa Temua?</h2>

      <p class="text-lg mb-8 max-w-2xl mx-auto">
        Nudimo najpovoljnije cijene, širok asortiman proizvoda i brzu isporuku. Uživaj u sigurnoj i
        lakoj kupovini — sve na jednom mjestu.
      </p>

      <RouterLink
        to="/register"
        class="bg-white text-blue-600 font-semibold px-6 py-3 rounded-lg shadow hover:bg-gray-100 transition"
      >
        Register
      </RouterLink>
    </div>
  </section>
  <footer class="bg-gray-900 text-white py-6">
    <div class="container mx-auto text-center">
      <p>&copy; 2025 Temu sa Temua. Sva prava zadržana.</p>
    </div>
  </footer>
</template>
