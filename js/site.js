    // 1. Mobile Navigation Toggle
    const mobileNavBtn = document.getElementById('mobile-nav-btn');
    const primaryNavLinks = document.getElementById('primary-nav-links');
    if (mobileNavBtn && primaryNavLinks) {
      mobileNavBtn.addEventListener('click', () => {
        const isOpen = primaryNavLinks.classList.toggle('mobile-open');
        mobileNavBtn.setAttribute('aria-expanded', String(isOpen));
      });
    }

    // 2. 1995 Photo Analog Pins (Updates the Ruled 3x5 Archival Index Card Below Without Blocking the Photo)
    const pinDetails = [
      {
        cardTitle: 'FIELD NOTE 01/05 — THE 1995 QUESTION',
        cardBody: '“How Should Artificial Intelligence Be Used to Enhance Our Society?” Asked in 1995, back when research meant pulling from a 1976 World Encyclopedia and library card catalogs. Less about silicon, more about what happens to people when machines start thinking.'
      },
      {
        cardTitle: 'FIELD NOTE 02/05 — “BRAIN POWER COMES FIRST”',
        cardBody: 'Look closely at the cord in the center: that’s a desktop monitor physically plugged into the frontal lobe of a hand-drawn human brain. Nine-year-old me was convinced that machines should be an extension of human curiosity, never a replacement for it.'
      },
      {
        cardTitle: 'FIELD NOTE 03/05 — LOTUS NOTES ON WINDOWS 3.1',
        cardBody: 'My very first data visualizations. I surveyed classmates and teachers, entered the tally sheets into Lotus Notes on Windows 3.1, and printed these bar charts on perforated dot-matrix paper. Twenty years of enterprise data architecture started right here.'
      },
      {
        cardTitle: 'FIELD NOTE 04/05 — 1ST PLACE BLUE RIBBON',
        cardBody: 'Pinned to the top right corner of the board, photographed on our living room pool table on 35mm film. Thirty years and plenty of statewide launches later, it’s honestly still my favorite credential.'
      },
      {
        cardTitle: 'FIELD NOTE 05/05 — THE ’95 SHIRT (EASTER EGG)',
        cardBody: 'Arms crossed, acid-wash jeans, and a legendary ’90s geometric triangle shirt—celebrated in peak ’90s fashion. Still proud of the project; arguably even prouder of the shirt. (Selecting this note also tints the subtle 3D keyhole lines in ’95 Gold & Teal!)'
      }
    ];

    let activePinIdx = 0;
    const pinButtons = document.querySelectorAll('.analog-pin');
    const cardTitle = document.getElementById('card-note-title');
    const cardBody = document.getElementById('card-note-body');
    const nextPinBtn = document.getElementById('next-pin-btn');
    const shirtEggBtn = document.getElementById('shirt-easter-egg-btn');

    function selectPin(index) {
      activePinIdx = index % pinDetails.length;
      const d = pinDetails[activePinIdx];

      pinButtons.forEach((btn, idx) => {
        btn.classList.toggle('active', idx === activePinIdx);
      });

      if (cardTitle) cardTitle.textContent = d.cardTitle;
      if (cardBody) cardBody.textContent = d.cardBody;
      if (nextPinBtn) nextPinBtn.textContent = `Next Detail (${activePinIdx + 1}/${pinDetails.length}) →`;

      if (window.SolKeyPortal) {
        if (activePinIdx === 4) {
          window.SolKeyPortal.trigger95ShirtEasterEgg();
        } else {
          window.SolKeyPortal.pulse();
        }
      }
    }

    pinButtons.forEach((btn) => {
      btn.addEventListener('click', () => {
        const idx = parseInt(btn.getAttribute('data-pin'), 10);
        selectPin(idx);
      });
    });

    if (nextPinBtn) {
      nextPinBtn.addEventListener('click', () => {
        selectPin(activePinIdx + 1);
      });
    }

    if (shirtEggBtn) {
      shirtEggBtn.addEventListener('click', () => {
        selectPin(4);
      });
    }
  
