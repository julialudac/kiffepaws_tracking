"use client"

import React from 'react';
import { AddCommand } from "@/components/CommandButtons";
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { addCustomer } from "@/actions";
import { Customer } from "@/entities/entitites";

export default function Page() {
  const firstnameInputRef = React.useRef<HTMLInputElement>(null);
  const surnameInputRef = React.useRef<HTMLInputElement>(null);
  const dogNameInputRef = React.useRef<HTMLInputElement>(null);
  const dogAgeInputRef = React.useRef<HTMLInputElement>(null);
  const dogBreedInputRef = React.useRef<HTMLInputElement>(null);
  const dogGenderInputRef = React.useRef<HTMLInputElement>(null);

  function handleAddCustomer() {
    const firstname = firstnameInputRef.current!.value.trim();
    const dogName = dogNameInputRef.current!.value.trim();
    if (!firstname || !dogName) {
      alert("Le prénom et le nom du chien sont obligatoires.");
      return;
    }

    const surname = surnameInputRef.current!.value.trim();
    const dogAgeValue = dogAgeInputRef.current!.value.trim();
    const dogBreed = dogBreedInputRef.current!.value.trim();
    const dogGender = dogGenderInputRef.current!.value.trim();

    const newCustomer: Customer = {
      id: Date.now(),
      firstname,
      surname: surname || undefined,
      status: "active",
      dog: {
        id: Date.now(),
        name: dogName,
        age: dogAgeValue && !isNaN(Number(dogAgeValue)) ? Number(dogAgeValue) : undefined,
        breed: dogBreed || undefined,
        sex: dogGender || undefined,
      },
    };

    // AddCommand closes the dialog (unmounting these inputs) as soon as this function
    // returns, before this promise settles — don't touch the refs in here, e.g. to
    // reset the form, or the resulting throw gets swallowed by the catch below and
    // shows the failure alert even though the customer was added successfully.
    addCustomer(newCustomer).then(() => {
      alert("Client ajouté avec succès.");
    }).catch(() => {
      alert("Erreur lors de l'ajout du client.");
    });
  }

  return <div>
    <h1>Customer Management</h1>
    <AddCommand title="Ajouter un client" updateFunc={handleAddCustomer}>
      <FieldGroup>
        <Field>
          <FieldLabel htmlFor="edit-firstname">Prénom</FieldLabel>
          <Input id="edit-firstname" ref={firstnameInputRef} type="text" />
        </Field>
        <Field>
          <FieldLabel htmlFor="edit-surname">Nom (facultatif)</FieldLabel>
          <Input id="edit-surname" ref={surnameInputRef} type="text" />
        </Field>
      </FieldGroup>
      Information sur le chien :
      <FieldGroup>
        <Field>
          <FieldLabel htmlFor="edit-dogname">Nom</FieldLabel>
          <Input id="edit-dogname" ref={dogNameInputRef} type="text" />
        </Field>
        <Field>
          <FieldLabel htmlFor="edit-dogage">Âge</FieldLabel>
          <Input id="edit-dogage" ref={dogAgeInputRef} type="number" />
        </Field>
        <Field>
          <FieldLabel htmlFor="edit-dogbreed">Race</FieldLabel>
          <Input id="edit-dogbreed" ref={dogBreedInputRef} type="text" />
        </Field>
        <Field>
          <FieldLabel htmlFor="edit-doggender">Sexe</FieldLabel>
          <Input id="edit-doggender" ref={dogGenderInputRef} type="text" />
        </Field>
      </FieldGroup>
    </AddCommand>
  </div>;
}