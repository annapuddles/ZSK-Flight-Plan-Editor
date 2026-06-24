function importNotecard(notecard) {
	let lines = notecard.split('\n');

	let departure = lines[0].split(';');
	let regions = lines[1].split('>');
	let alts = lines[2].split('>');
	let arrival = lines[3].split(';');

	let departurePos = departure[2].substring(1, departure[2].length - 1).split(',');
	let arrivalPos = arrival[2].substring(1, arrival[2].length - 1).split(',');

	document.getElementById('departure-region').value = departure[0];
	document.getElementById('departure-runway').value = departure[1];
	document.getElementById('departure-x').value = departurePos[0];
	document.getElementById('departure-y').value = departurePos[1];
	document.getElementById('departure-z').value = departurePos[2];
	document.getElementById('departure-heading').value = departure[3];

	document.getElementById('waypoints').innerHTML = '';
	for (let i = 0; i < regions.length; ++i) {
		if (regions[i] && alts[i]) {
			addWaypoint(null, null, regions[i], alts[i]);
		}
	}

	document.getElementById('arrival-region').value = arrival[0];
	document.getElementById('arrival-runway').value = arrival[1];
	document.getElementById('arrival-x').value = arrivalPos[0];
	document.getElementById('arrival-y').value = arrivalPos[1];
	document.getElementById('arrival-z').value = arrivalPos[2];
	document.getElementById('arrival-heading').value = arrival[3];

	updateDepartureSlurl();
	updateArrivalSlurl();
}

function fetchNotecard(url) {
	fetch(url)
	.then(resp => resp.text())
	.then(text => importNotecard(text));
}

function createSlurl(region, x, y, z) {
	return `https://maps.secondlife.com/secondlife/${encodeURI(region)}/${x}/${y}/${z}`;
}

function updateSlurl(e, region, x, y, z) {
	if (!e) {
		return;
	}

	e.innerHTML = '';

	if (!(region && x && y && z)) {
		return;
	}

	const slurl = createSlurl(region, x, y, z);
		
	let a = document.createElement('a');
	a.href = slurl;
	a.target = '_blank';
	a.innerHTML = `<i class="fa-solid fa-map-location-dot"/> ${region}`;

	e.appendChild(a);
}

function updateDepartureSlurl() {
	const region = document.getElementById('departure-region').value;
	const x = document.getElementById('departure-x').value;
	const y = document.getElementById('departure-y').value;
	const z = document.getElementById('departure-z').value;
	updateSlurl(document.getElementById('departure-slurl'), region, x, y, z);
}

function updateArrivalSlurl() {
	const region = document.getElementById('arrival-region').value;
	const x = document.getElementById('arrival-x').value;
	const y = document.getElementById('arrival-y').value;
	const z = document.getElementById('arrival-z').value;
	updateSlurl(document.getElementById('arrival-slurl'), region, x, y, z);
}

function clearFlightPlan() {
	document.getElementById('departure-region').value = '';
	document.getElementById('departure-runway').value = '';
	document.getElementById('departure-x').value = '';
	document.getElementById('departure-y').value = '';
	document.getElementById('departure-z').value = '';
	document.getElementById('departure-heading').value = '';
	document.getElementById('arrival-region').value = '';
	document.getElementById('arrival-runway').value = '';
	document.getElementById('arrival-x').value = '';
	document.getElementById('arrival-y').value = '';
	document.getElementById('arrival-z').value = '';
	document.getElementById('arrival-heading').value = '';
	document.getElementById('waypoints').innerHTML = '';

	updateDepartureSlurl();
	updateArrivalSlurl();
}

function addWaypoint(position, anchor, region, alt) {
	const waypoints = document.getElementById('waypoints');

	let waypoint = document.createElement('div');
	waypoint.className = 'waypoint';

	let icon = document.createElement('span');
	icon.className = 'badge bg-dark';
	icon.innerHTML = '<i class="fa-solid fa-location-dot"/>';

	let slurl = document.createElement('span');
	if (region && alt) {
		updateSlurl(slurl, region, 128, 128, alt);
	}

	let regionInput = document.createElement('input');
	regionInput.className = 'region form-control form-control-sm';
	if (region) {
		regionInput.value = region;
	}
	regionInput.addEventListener('input', () => updateSlurl(slurl, regionInput.value, 128, 128, altInput.value));

	let altInput = document.createElement('input');
	altInput.type = 'number';
	altInput.className = 'alt form-control form-control-sm';
	if (alt) {
		altInput.value = alt;
	} else if (anchor) {
		altInput.value = anchor.querySelector('.alt').value;
	} else if (waypoints.lastChild) {
		altInput.value = waypoints.lastChild.querySelector('.alt').value;
	}
	altInput.addEventListener('input', () => updateSlurl(slurl, regionInput.value, 128, 128, altInput.value));

	let deleteBtn = document.createElement('button');
	deleteBtn.type = 'button';
	deleteBtn.className = 'delete-waypoint btn btn-sm btn-danger';
	deleteBtn.title = 'Remove the waypoint';
	deleteBtn.innerHTML = '<i class="fa-solid fa-minus"/>';
	deleteBtn.addEventListener('click', () => waypoint.remove());

	let insertBtns = document.createElement('div');
	insertBtns.className = 'input-group';

	let insertBeforeBtn = document.createElement('button');
	insertBeforeBtn.type = 'button';
	insertBeforeBtn.className = 'insert-waypoint btn btn-sm btn-primary';
	insertBeforeBtn.title = 'Add a new waypoint before this one';
	insertBeforeBtn.innerHTML = '<i class="fa-solid fa-caret-up"/>';
	insertBeforeBtn.addEventListener('click', () => addWaypoint('before', waypoint));

	let insertLbl = document.createElement('button');
	insertLbl.type = 'button';
	insertLbl.className = 'btn btn-sm btn-primary';
	insertLbl.innerHTML = '<i class="fa-solid fa-plus"/>';
	insertLbl.disabled = true;

	let insertAfterBtn = document.createElement('button');
	insertAfterBtn.type = 'button';
	insertAfterBtn.className = 'insert-waypoint btn btn-sm btn-primary';
	insertAfterBtn.title = 'Add a new waypoint after this one';
	insertAfterBtn.innerHTML = '<i class="fa-solid fa-caret-down"/>';
	insertAfterBtn.addEventListener('click', () => addWaypoint('after', waypoint));

	insertBtns.appendChild(insertBeforeBtn);
	insertBtns.appendChild(insertLbl);
	insertBtns.appendChild(insertAfterBtn);

	waypoint.appendChild(icon);
	waypoint.appendChild(regionInput);
	waypoint.appendChild(altInput);
	waypoint.appendChild(slurl);
	waypoint.appendChild(insertBtns);
	waypoint.appendChild(deleteBtn);

	if (anchor) {
		if (position == 'before') {
			waypoints.insertBefore(waypoint, anchor);
		} else if (position == 'after') {
			waypoints.insertBefore(waypoint, anchor.nextSibling);
		}
	} else {
		waypoints.appendChild(waypoint);
	}
}

function showMessageOnButton(button, message) {
	const content = button.innerHTML;
	button.disabled = true;
	button.innerHTML = '<i class="fa-solid fa-circle-check"/> ' + message;
	setTimeout(() => {
		button.innerHTML = content;
		button.disabled = false;
	}, 1000);
}

function generateNotecard() {
	const dr = document.getElementById('departure-region').value;
	const dn = document.getElementById('departure-runway').value;
	const dx = document.getElementById('departure-x').value;
	const dy = document.getElementById('departure-y').value;
	const dz = document.getElementById('departure-z').value;
	const dh = document.getElementById('departure-heading').value;

	let regions = [];
	document.querySelectorAll('.waypoint').forEach(w => regions.push(w.querySelector('.region').value));
	let alts = [];
	document.querySelectorAll('.waypoint').forEach(w => alts.push(w.querySelector('.alt').value));

	const ar = document.getElementById('arrival-region').value;
	const an = document.getElementById('arrival-runway').value;
	const ax = document.getElementById('arrival-x').value;
	const ay = document.getElementById('arrival-y').value;
	const az = document.getElementById('arrival-z').value;
	const ah = document.getElementById('arrival-heading').value;

	return `${dr};${dn};<${dx},${dy},${dz}>;${dh}\n` +
		regions.join('>') + '\n' +
		alts.join('>') + '\n' +
		`${ar};${an};<${ax},${ay},${az}>;${ah}`;
}

window.addEventListener('load', function() {
	document.getElementById('upload')?.addEventListener('change', function() {
		if (this.files.length == 0) {
			return;
		}
		const reader = new FileReader();
		reader.onload = event => importNotecard(event.target.result);
		reader.readAsText(this.files[0]);
		this.value = '';
	});

	document.getElementById('paste')?.addEventListener('click', function() {
		navigator.clipboard.readText().then(text => importNotecard(text));
	});

	document.getElementById('clear')?.addEventListener('click', function() {
		clearFlightPlan();
	});

	document.getElementById('add-waypoint')?.addEventListener('click', function() {
		addWaypoint();
	});

	document.getElementById('copy-notecard')?.addEventListener('click', function() {
		showMessageOnButton(this, 'Copied!');
		navigator.clipboard.writeText(generateNotecard());
	});

	document.getElementById('download')?.addEventListener('click', function() {
		const blob = new Blob([generateNotecard()], {type: 'text/plain'});
		let a = document.createElement('a');
		a.download = 'flightplan.txt';
		a.href = URL.createObjectURL(blob);
		a.downloadUrl = ['text/plain', a.download, a.href].join(':');
		a.style.display = 'none';
		document.body.appendChild(a);
		a.click();
		document.body.removeChild(a);
		setTimeout(() => URL.revokeObjectURL(a.href), 1500);
	});

	document.getElementById('departure-slurl-btn')?.addEventListener('click', function() {
		navigator.clipboard.readText().then(text => {
			const slurl = new URL(text);

			const segments = slurl.pathname.split('/');

			switch (slurl.protocol) {
				case 'http:':
				case 'https:':
					document.getElementById('departure-region').value = decodeURI(segments[2]);
					document.getElementById('departure-x').value = segments[3];
					document.getElementById('departure-y').value = segments[4];
					if (segments[6]) {
						document.getElementById('departure-z').value = segments[5];
					} else {
						document.getElementById('departure-z').value = 0;
					}
					break;
				case 'secondlife:':
					document.getElementById('departure-region').value = decodeURI(slurl.hostname);
					document.getElementById('departure-x').value = segments[1];
					document.getElementById('departure-y').value = segments[2];
					if (segments[3]) {
						document.getElementById('departure-z').value = segments[3];
					} else {
						document.getElementById('departure-z').value = 0;
					}
					break;
			}

			updateDepartureSlurl();
		});
	});

	document.getElementById('arrival-slurl-btn')?.addEventListener('click', function() {
		navigator.clipboard.readText().then(text => {
			const slurl = new URL(text);

			const segments = slurl.pathname.split('/');

			switch (slurl.protocol) {
				case 'http:':
				case 'https:':
					document.getElementById('arrival-region').value = decodeURI(segments[2]);
					document.getElementById('arrival-x').value = segments[3];
					document.getElementById('arrival-y').value = segments[4];
					if (segments[6]) {
						document.getElementById('arrival-z').value = segments[5];
					} else {
						document.getElementById('arrival-z').value = 0;
					}
					break;
				case 'secondlife:':
					document.getElementById('arrival-region').value = decodeURI(slurl.hostname);
					document.getElementById('arrival-x').value = segments[1];
					document.getElementById('arrival-y').value = segments[2];
					if (segments[3]) {
						document.getElementById('arrival-z').value = segments[3];
					} else {
						document.getElementById('arrival-z').value = 0;
					}
					break;
			}

			updateArrivalSlurl();
		});
	});

	document.querySelectorAll('.departure-slurl-update').forEach(e => e.addEventListener('input', updateDepartureSlurl));
	document.querySelectorAll('.arrival-slurl-update').forEach(e => e.addEventListener('input', updateArrivalSlurl));

	document.querySelectorAll('.flightplan').forEach(fp => {
		const fr = fp.getAttribute('data-from');
		const to = fp.getAttribute('data-to');
		const desc = fp.getAttribute('data-desc');

		fp.className = 'flightplan card text-white bg-primary mb-3';
		let fpCardHeader = document.createElement('div');
		fpCardHeader.className = 'card-header';
		fpCardHeader.innerHTML = `<i class="fa-solid fa-plane-departure"/> <span class="badge bg-primary">${fr}</span> <i class="fa-solid fa-right-long"/> <span class="badge bg-primary">${to}</span> <i class="fa-solid fa-plane-arrival"/>`;

		fp.appendChild(fpCardHeader);

		if (desc) {
			let fpCardBody = document.createElement('div');
			fpCardBody.className = 'card-body';
			let fpDesc = document.createElement('p');
			fpDesc.className = 'card-text';
			fpDesc.innerText = desc;
			fpCardBody.appendChild(fpDesc);
			fp.appendChild(fpCardBody);
		}

		fp.addEventListener('click', () => {
			fetchNotecard(`flightplans/${fr}_${to}.txt`);
			document.getElementById('fp-close').click();
		});
	});

	document.getElementById('paste-waypoint').addEventListener('click', function() {
		navigator.clipboard.readText().then(text => {
			text.split('\n').forEach(line => {
				const slurl = new URL(line.split(',')[0]);
				const segments = slurl.pathname.split('/');
				addWaypoint(null, null, decodeURI(segments[2]), segments[5]);
			});
		});
	});

	clearFlightPlan();
});
